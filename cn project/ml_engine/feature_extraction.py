import pandas as pd
import numpy as np

def extract_features(df):
    """
    Extracts core features from raw traffic dataset, calculates computed metrics,
    and produces summary statistics for tabular and UI display.
    """
    df_ext = df.copy()
    
    # Ensure all important features exist
    if 'flow_duration' in df_ext.columns and 'bytes_transferred' in df_ext.columns:
        duration_safe = df_ext['flow_duration'].apply(lambda x: max(float(x), 0.001))
        df_ext['flow_rate_bps'] = (df_ext['bytes_transferred'] * 8 / duration_safe).round(2)
        df_ext['flow_rate_mbps'] = (df_ext['flow_rate_bps'] / 1_000_000).round(4)
        
    if 'flow_duration' in df_ext.columns and 'packet_count' in df_ext.columns:
        duration_safe = df_ext['flow_duration'].apply(lambda x: max(float(x), 0.001))
        df_ext['packets_per_sec'] = (df_ext['packet_count'] / duration_safe).round(2)

    if 'bytes_transferred' in df_ext.columns and 'packet_count' in df_ext.columns:
        count_safe = df_ext['packet_count'].apply(lambda x: max(int(x), 1))
        df_ext['avg_packet_size'] = (df_ext['bytes_transferred'] / count_safe).round(2)
        
    # Generate feature summary stats
    numeric_cols = df_ext.select_dtypes(include=[np.number]).columns.tolist()
    summary_stats = {}
    
    for col in numeric_cols:
        summary_stats[col] = {
            'min': float(df_ext[col].min()),
            'max': float(df_ext[col].max()),
            'mean': float(round(df_ext[col].mean(), 2)),
            'std': float(round(df_ext[col].std(), 2))
        }
        
    # Format table records for UI display (first 100 rows preview)
    display_cols = [
        'timestamp', 'source_ip', 'destination_ip', 'protocol', 
        'source_port', 'destination_port', 'packet_size', 
        'flow_duration', 'packet_count', 'bytes_transferred', 
        'flow_rate_mbps', 'packets_per_sec', 'avg_packet_size', 'traffic_label'
    ]
    available_cols = [c for c in display_cols if c in df_ext.columns]
    
    table_sample = df_ext[available_cols].head(100).to_dict(orient='records')
    
    return {
        'df_extracted': df_ext,
        'summary_stats': summary_stats,
        'table_sample': table_sample,
        'total_features': len(df_ext.columns),
        'extracted_feature_names': available_cols
    }
