import os
import pandas as pd
import numpy as np
from flask import Flask, render_template, request, jsonify
from ml_engine.preprocessing import TrafficDataPreprocessor
from ml_engine.feature_extraction import extract_features
from ml_engine.classification import NetworkTrafficClassifier
from ml_engine.forecasting import NetworkTrafficForecaster

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16 MB max upload

# Global State for active session dataset
current_df = None
preprocessor = TrafficDataPreprocessor()
classifier = NetworkTrafficClassifier()
forecaster = NetworkTrafficForecaster()
latest_analysis = {}

SAMPLE_PATH = os.path.join('data', 'sample_network_traffic.csv')

def load_default_data():
    global current_df
    if os.path.exists(SAMPLE_PATH):
        current_df = pd.read_csv(SAMPLE_PATH)
    else:
        # Fallback inline creation if needed
        from generate_dataset import generate_sample_traffic
        generate_sample_traffic()
        current_df = pd.read_csv(SAMPLE_PATH)
    return current_df

# Ensure sample data loaded on startup
load_default_data()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/dataset/sample', methods=['GET'])
def get_sample_dataset():
    global current_df
    try:
        df = load_default_data()
        run_full_ml_pipeline(df)
        return jsonify({
            'status': 'success',
            'message': 'Sample dataset loaded successfully.',
            'record_count': len(df),
            'columns': list(df.columns),
            'sample_data': df.head(15).to_dict(orient='records'),
            'analysis': latest_analysis
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/dataset/upload', methods=['POST'])
def upload_dataset():
    global current_df
    if 'file' not in request.files:
        return jsonify({'status': 'error', 'message': 'No file uploaded.'}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({'status': 'error', 'message': 'No file selected.'}), 400
        
    if not file.filename.endswith('.csv'):
        return jsonify({'status': 'error', 'message': 'Invalid file type. Please upload a CSV file.'}), 400
        
    try:
        df = pd.read_csv(file)
        if len(df) == 0:
            return jsonify({'status': 'error', 'message': 'Uploaded CSV is empty.'}), 400
            
        current_df = df
        run_full_ml_pipeline(current_df)
        
        return jsonify({
            'status': 'success',
            'message': f'Uploaded dataset with {len(df)} records successfully processed.',
            'record_count': len(df),
            'columns': list(df.columns),
            'sample_data': df.head(15).to_dict(orient='records'),
            'analysis': latest_analysis
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': f'Error reading CSV file: {str(e)}'}), 500

@app.route('/api/preprocess', methods=['POST'])
def run_preprocessing():
    global current_df, preprocessor
    if current_df is None:
        return jsonify({'status': 'error', 'message': 'No dataset available.'}), 400
    try:
        df_clean, X_scaled, summary = preprocessor.validate_and_preprocess(current_df)
        return jsonify({'status': 'success', 'summary': summary})
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/features', methods=['POST'])
def run_feature_extraction():
    global current_df
    if current_df is None:
        return jsonify({'status': 'error', 'message': 'No dataset available.'}), 400
    try:
        feature_data = extract_features(current_df)
        return jsonify({
            'status': 'success',
            'total_features': feature_data['total_features'],
            'summary_stats': feature_data['summary_stats'],
            'table_sample': feature_data['table_sample'],
            'feature_names': feature_data['extracted_feature_names']
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/classify', methods=['POST'])
def run_classification():
    global current_df, preprocessor, classifier
    if current_df is None:
        return jsonify({'status': 'error', 'message': 'No dataset available.'}), 400
    try:
        df_clean, _, prep_summary = preprocessor.validate_and_preprocess(current_df)
        X_train_scaled, X_test_scaled, y_train, y_test, X_train, X_test = preprocessor.get_train_test_split(df_clean)
        
        clf_results = classifier.train_and_evaluate_all(
            X_train_scaled, X_test_scaled, y_train, y_test,
            feature_names=preprocessor.feature_columns,
            class_names=prep_summary['target_classes']
        )
        return jsonify({'status': 'success', 'classification': clf_results})
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/forecast', methods=['POST'])
def run_forecasting():
    global current_df, forecaster
    if current_df is None:
        return jsonify({'status': 'error', 'message': 'No dataset available.'}), 400
    try:
        data = request.get_json() or {}
        horizon = int(data.get('horizon', 10))
        forecast_results = forecaster.train_and_forecast(current_df, forecast_horizon=horizon)
        return jsonify({'status': 'success', 'forecasting': forecast_results})
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/predict_single', methods=['POST'])
def predict_single():
    global preprocessor, classifier
    try:
        data = request.get_json()
        if not data:
            return jsonify({'status': 'error', 'message': 'Invalid input payload.'}), 400
            
        src_port = float(data.get('source_port', 1024))
        dst_port = float(data.get('destination_port', 80))
        packet_size = float(data.get('packet_size', 512))
        flow_duration = max(float(data.get('flow_duration', 1.0)), 0.001)
        packet_count = float(data.get('packet_count', 10))
        bytes_transferred = float(data.get('bytes_transferred', 5120))
        protocol = str(data.get('protocol', 'TCP'))
        
        flow_rate = bytes_transferred / flow_duration
        packet_rate = packet_count / flow_duration
        avg_packet_size = bytes_transferred / max(packet_count, 1)
        
        # Encode protocol
        proto_encoded = 0
        if hasattr(preprocessor.protocol_encoder, 'classes_'):
            classes = list(preprocessor.protocol_encoder.classes_)
            proto_encoded = classes.index(protocol) if protocol in classes else 0
            
        feat_vector = np.array([[
            src_port, dst_port, packet_size, flow_duration,
            packet_count, bytes_transferred, flow_rate,
            packet_rate, avg_packet_size, proto_encoded
        ]])
        
        feat_scaled = preprocessor.scaler.transform(feat_vector)
        pred_res = classifier.predict_single_flow(feat_scaled)
        
        pred_label = pred_res['predicted_class']
        
        # Generate actionable security recommendation
        if pred_label == 'Normal':
            risk_badge = '🟢 Normal'
            recommendation = 'Traffic pattern is consistent with normal baseline. No immediate action required.'
        elif pred_label == 'Suspicious':
            risk_badge = '🟠 Suspicious'
            recommendation = f'Investigate unusual traffic pattern on port {int(dst_port)}. Monitor IP for rate anomalies.'
        else:
            risk_badge = '🔴 Malicious'
            recommendation = f'CRITICAL: Potential threat detected ({int(packet_count)} packets, {bytes_transferred} bytes). Trigger firewall rule and isolate source host.'
            
        return jsonify({
            'status': 'success',
            'prediction': pred_label,
            'risk_badge': risk_badge,
            'probabilities': pred_res['probabilities'],
            'recommendation': recommendation,
            'metrics': {
                'flow_rate_mbps': round(flow_rate * 8 / 1_000_000, 4),
                'packet_rate': round(packet_rate, 2),
                'avg_packet_size': round(avg_packet_size, 2)
            }
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

def run_full_ml_pipeline(df):
    global preprocessor, classifier, forecaster, latest_analysis
    # Preprocessing
    df_clean, _, prep_summary = preprocessor.validate_and_preprocess(df)
    X_train_scaled, X_test_scaled, y_train, y_test, _, _ = preprocessor.get_train_test_split(df_clean)
    
    # Feature extraction
    feature_info = extract_features(df)
    
    # Classification
    clf_res = classifier.train_and_evaluate_all(
        X_train_scaled, X_test_scaled, y_train, y_test,
        feature_names=preprocessor.feature_columns,
        class_names=prep_summary['target_classes']
    )
    
    # Forecasting
    forecast_res = forecaster.train_and_forecast(df, forecast_horizon=10)
    
    # Category proportions
    counts = df['traffic_label'].value_counts() if 'traffic_label' in df.columns else pd.Series()
    total = len(df)
    normal_pct = round(float(counts.get('Normal', 0)) / total * 100, 1) if total > 0 else 0
    susp_pct = round(float(counts.get('Suspicious', 0)) / total * 100, 1) if total > 0 else 0
    mal_pct = round(float(counts.get('Malicious', 0)) / total * 100, 1) if total > 0 else 0
    
    # Protocol distribution
    proto_dist = df['protocol'].value_counts().to_dict() if 'protocol' in df.columns else {}
    
    # Destination port distribution
    port_dist = df['destination_port'].value_counts().head(5).to_dict() if 'destination_port' in df.columns else {}
    port_dist = {str(k): int(v) for k, v in port_dist.items()}
    
    latest_analysis = {
        'total_flows': total,
        'normal_pct': normal_pct,
        'suspicious_pct': susp_pct,
        'malicious_pct': mal_pct,
        'classification_accuracy': clf_res['primary_metrics']['accuracy'],
        'current_load_mb': forecast_res['current_load_mb'],
        'predicted_next_load_mb': forecast_res['predicted_next_load_mb'],
        'protocol_distribution': proto_dist,
        'port_distribution': port_dist,
        'preprocessing_summary': prep_summary,
        'feature_info': {
            'total_features': feature_info['total_features'],
            'summary_stats': feature_info['summary_stats'],
            'table_sample': feature_info['table_sample']
        },
        'classification': clf_res,
        'forecasting': forecast_res
    }

if __name__ == '__main__':
    print("Starting Machine Learning Network Traffic Classification & Forecasting server on http://127.0.0.1:5000 ...")
    app.run(host='0.0.0.0', port=5000, debug=True)
