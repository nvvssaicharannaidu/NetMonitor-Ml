import pandas as pd
from ml_engine.preprocessing import TrafficDataPreprocessor
from ml_engine.feature_extraction import extract_features
from ml_engine.classification import NetworkTrafficClassifier
from ml_engine.forecasting import NetworkTrafficForecaster

def test_pipeline():
    print("Testing ML Pipeline...")
    df = pd.read_csv('data/sample_network_traffic.csv')
    print(f"Loaded CSV with {len(df)} rows.")
    
    # 1. Feature Extraction
    feat_res = extract_features(df)
    print(f"Extracted {feat_res['total_features']} features.")
    
    # 2. Preprocessing
    preprocessor = TrafficDataPreprocessor()
    df_clean, X_scaled_df, summary = preprocessor.validate_and_preprocess(df)
    print(f"Preprocessing completed. Cleaned rows: {summary['final_rows']}")
    
    # Train test split
    X_train_scaled, X_test_scaled, y_train, y_test, X_train, X_test = preprocessor.get_train_test_split(df_clean)
    
    # 3. Classification
    classifier = NetworkTrafficClassifier()
    clf_res = classifier.train_and_evaluate_all(
        X_train_scaled, X_test_scaled, y_train, y_test, 
        feature_names=preprocessor.feature_columns, 
        class_names=summary['target_classes']
    )
    print(f"Random Forest Accuracy: {clf_res['primary_metrics']['accuracy']}%")
    
    # 4. Forecasting
    forecaster = NetworkTrafficForecaster()
    forecast_res = forecaster.train_and_forecast(df, forecast_horizon=10)
    print(f"LSTM Forecasting MAE: {forecast_res['model_comparisons']['LSTM']['MAE']}")
    print(f"Next 10 predicted values: {forecast_res['horizon_forecast']}")
    
    print("ML Pipeline Test SUCCESS!")

if __name__ == '__main__':
    test_pipeline()
