import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder

REQUIRED_COLUMNS = [
    'timestamp', 'source_ip', 'destination_ip', 'protocol', 
    'source_port', 'destination_port', 'packet_size', 
    'flow_duration', 'packet_count', 'bytes_transferred'
]

class TrafficDataPreprocessor:
    def __init__(self):
        self.scaler = StandardScaler()
        self.protocol_encoder = LabelEncoder()
        self.label_encoder = LabelEncoder()
        self.feature_columns = []
        self.target_column = 'traffic_label'
        
    def validate_and_preprocess(self, df):
        """
        Runs missing-value handling, duplicate removal, categorical encoding,
        and numerical feature scaling. Returns preprocessed df and metadata logs.
        """
        logs = []
        df_clean = df.copy()
        
        # Standardize column names (lowercase & stripped)
        column_mapping = {
            'time': 'timestamp', 'date': 'timestamp', 'datetime': 'timestamp',
            'proto': 'protocol', 'src_ip': 'source_ip', 'dst_ip': 'destination_ip',
            'src_port': 'source_port', 'dst_port': 'destination_port',
            'sport': 'source_port', 'dport': 'destination_port',
            'pkt_size': 'packet_size', 'size': 'packet_size',
            'duration': 'flow_duration', 'flow_dur': 'flow_duration',
            'packets': 'packet_count', 'num_packets': 'packet_count', 'pkt_count': 'packet_count',
            'bytes': 'bytes_transferred', 'total_bytes': 'bytes_transferred',
            'label': 'traffic_label', 'class': 'traffic_label', 'type': 'traffic_label'
        }
        
        renamed_cols = {}
        for col in df_clean.columns:
            cleaned_col = str(col).strip().lower()
            if cleaned_col in column_mapping:
                renamed_cols[col] = column_mapping[cleaned_col]
            else:
                renamed_cols[col] = cleaned_col
                
        df_clean.rename(columns=renamed_cols, inplace=True)
        
        # Fill missing essential columns with defaults if absent
        if 'source_port' not in df_clean.columns: df_clean['source_port'] = 80
        if 'destination_port' not in df_clean.columns: df_clean['destination_port'] = 80
        if 'packet_size' not in df_clean.columns: df_clean['packet_size'] = 512
        if 'flow_duration' not in df_clean.columns: df_clean['flow_duration'] = 1.0
        if 'packet_count' not in df_clean.columns: df_clean['packet_count'] = 10
        if 'bytes_transferred' not in df_clean.columns: df_clean['bytes_transferred'] = 5120
        if 'protocol' not in df_clean.columns: df_clean['protocol'] = 'TCP'
        if 'traffic_label' not in df_clean.columns: df_clean['traffic_label'] = 'Normal'
        
        # Standardize traffic_label capitalization
        df_clean['traffic_label'] = df_clean['traffic_label'].astype(str).str.title()
        
        # 1. Missing Values
        initial_count = len(df_clean)
        missing_summary = df_clean.isnull().sum().to_dict()
        total_missing = sum(missing_summary.values())
        
        if total_missing > 0:
            logs.append(f"Found {total_missing} missing values. Applying median/mode imputation.")
            for col in df_clean.columns:
                if df_clean[col].dtype in ['float64', 'int64']:
                    df_clean[col] = df_clean[col].fillna(df_clean[col].median())
                else:
                    df_clean[col] = df_clean[col].fillna(df_clean[col].mode()[0])
        else:
            logs.append("No missing values detected.")
            
        # 2. Duplicate Removal
        duplicate_count = df_clean.duplicated().sum()
        if duplicate_count > 0:
            df_clean = df_clean.drop_duplicates()
            logs.append(f"Removed {duplicate_count} duplicate rows.")
        else:
            logs.append("No duplicate records found.")
            
        # 3. Ensure Derived Features exist
        df_clean['flow_duration_safe'] = df_clean['flow_duration'].apply(lambda x: max(float(x), 0.001))
        df_clean['flow_rate'] = (df_clean['bytes_transferred'] / df_clean['flow_duration_safe']).round(2)
        df_clean['packet_rate'] = (df_clean['packet_count'] / df_clean['flow_duration_safe']).round(2)
        df_clean['avg_packet_size'] = (df_clean['bytes_transferred'] / df_clean['packet_count'].apply(lambda x: max(int(x), 1))).round(2)
        df_clean.drop(columns=['flow_duration_safe'], inplace=True, errors='ignore')

        # 4. Categorical Encoding
        if 'protocol' in df_clean.columns:
            df_clean['protocol_encoded'] = self.protocol_encoder.fit_transform(df_clean['protocol'].astype(str))
            logs.append(f"Encoded 'protocol' column using LabelEncoder: {list(self.protocol_encoder.classes_)}.")
            
        if self.target_column in df_clean.columns:
            df_clean['target_encoded'] = self.label_encoder.fit_transform(df_clean[self.target_column].astype(str))
            logs.append(f"Encoded target classes '{self.target_column}': {list(self.label_encoder.classes_)}.")
        else:
            df_clean['target_encoded'] = 0
            
        # Define numerical feature set for ML
        num_features = [
            'source_port', 'destination_port', 'packet_size', 
            'flow_duration', 'packet_count', 'bytes_transferred', 
            'flow_rate', 'packet_rate', 'avg_packet_size', 'protocol_encoded'
        ]
        
        self.feature_columns = [f for f in num_features if f in df_clean.columns]
        
        # 5. Scaling
        X_scaled = self.scaler.fit_transform(df_clean[self.feature_columns])
        X_scaled_df = pd.DataFrame(X_scaled, columns=[f"{c}_scaled" for c in self.feature_columns])
        
        logs.append(f"Applied StandardScaler scaling to {len(self.feature_columns)} numerical features.")
        logs.append(f"Final cleaned dataset size: {len(df_clean)} records.")
        
        summary = {
            'initial_rows': initial_count,
            'final_rows': len(df_clean),
            'missing_values': total_missing,
            'duplicates_removed': int(duplicate_count),
            'feature_count': len(self.feature_columns),
            'features': self.feature_columns,
            'target_classes': list(self.label_encoder.classes_) if hasattr(self.label_encoder, 'classes_') else [],
            'logs': logs
        }
        
        return df_clean, X_scaled_df, summary
        
    def get_train_test_split(self, df_clean, test_size=0.2):
        X = df_clean[self.feature_columns]
        y = df_clean['target_encoded']
        
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=42, stratify=y if len(np.unique(y)) > 1 else None
        )
        
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        return X_train_scaled, X_test_scaled, y_train, y_test, X_train, X_test
