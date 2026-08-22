import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.svm import SVC
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix

class NetworkTrafficClassifier:
    def __init__(self):
        self.models = {
            'Random Forest': RandomForestClassifier(n_estimators=100, max_depth=12, random_state=42),
            'Decision Tree': DecisionTreeClassifier(max_depth=10, random_state=42),
            'SVM': SVC(probability=True, kernel='rbf', C=1.0, random_state=42),
            'Naive Bayes': GaussianNB(),
            'KNN': KNeighborsClassifier(n_neighbors=5)
        }
        self.trained_models = {}
        self.feature_names = []
        self.class_names = ['Normal', 'Suspicious', 'Malicious']
        self.primary_model_name = 'Random Forest'

    def train_and_evaluate_all(self, X_train, X_test, y_train, y_test, feature_names, class_names):
        """
        Trains primary model (Random Forest) + 4 comparison models,
        calculates metrics (Accuracy, Precision, Recall, F1, Confusion Matrix),
        and extracts feature importances.
        """
        self.feature_names = feature_names
        self.class_names = [str(c) for c in class_names]
        results = {}
        
        for name, model in self.models.items():
            model.fit(X_train, y_train)
            self.trained_models[name] = model
            
            y_pred = model.predict(X_test)
            
            acc = float(accuracy_score(y_test, y_pred))
            prec = float(precision_score(y_test, y_pred, average='weighted', zero_division=0))
            rec = float(recall_score(y_test, y_pred, average='weighted', zero_division=0))
            f1 = float(f1_score(y_test, y_pred, average='weighted', zero_division=0))
            
            cm = confusion_matrix(y_test, y_pred).tolist()
            
            results[name] = {
                'accuracy': round(acc * 100, 2),
                'precision': round(prec * 100, 2),
                'recall': round(rec * 100, 2),
                'f1_score': round(f1 * 100, 2),
                'confusion_matrix': cm
            }
            
        # Get feature importance for Random Forest
        rf_model = self.trained_models['Random Forest']
        importances = rf_model.feature_importances_
        feature_imp = [
            {'feature': name, 'importance': round(float(imp) * 100, 2)}
            for name, imp in sorted(zip(feature_names, importances), key=lambda x: x[1], reverse=True)
        ]
        
        primary_metrics = results[self.primary_model_name]
        
        return {
            'primary_model': self.primary_model_name,
            'primary_metrics': primary_metrics,
            'model_comparisons': results,
            'feature_importances': feature_imp,
            'class_labels': self.class_names
        }

    def predict_single_flow(self, flow_features_scaled):
        """
        Predicts traffic class for a single input packet/flow.
        """
        if self.primary_model_name not in self.trained_models:
            raise ValueError("Models have not been trained yet.")
            
        model = self.trained_models[self.primary_model_name]
        pred_encoded = model.predict(flow_features_scaled)[0]
        
        if hasattr(model, "predict_proba"):
            probabilities = model.predict_proba(flow_features_scaled)[0].tolist()
            prob_dict = {
                self.class_names[i]: round(float(p) * 100, 2)
                for i, p in enumerate(probabilities)
                if i < len(self.class_names)
            }
        else:
            prob_dict = {}
            
        predicted_class = self.class_names[pred_encoded] if pred_encoded < len(self.class_names) else str(pred_encoded)
        
        return {
            'predicted_class': predicted_class,
            'probabilities': prob_dict
        }
