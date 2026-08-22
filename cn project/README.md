# Machine Learning Approach for Network Traffic Classification and Forecasting

An intelligent, web-based network traffic monitoring, classification, and forecasting application designed for network analysis and college project review.

![Network ML Dashboard](static/css/style.css)

## 📌 Project Overview

This project provides an end-to-end Machine Learning pipeline for network traffic management and threat analysis, featuring:

1. **Module 1 – Traffic Classification**:
   - Primary Algorithm: **Random Forest Classifier**
   - Comparison Algorithms: Decision Tree, Support Vector Machine (SVM), Naive Bayes (GaussianNB), and K-Nearest Neighbors (KNN)
   - Categories: **🟢 Normal Traffic**, **🟠 Suspicious Traffic**, **🔴 Malicious Traffic**
   - Evaluation Metrics: Accuracy, Precision, Recall, F1-Score, and 3x3 Confusion Matrix

2. **Module 2 – Data Collection & Feature Extraction**:
   - Visual map of network data sources (Routers, Switches, Firewalls, PCAPs, Network Logs, CSV datasets)
   - Feature table detailing: `source_ip`, `destination_ip`, `protocol`, `source_port`, `destination_port`, `packet_size`, `flow_duration`, `packet_count`, `bytes_transferred`, `flow_rate_mbps`, `packets_per_sec`, and `avg_packet_size`.

3. **Module 3 – Network Traffic Forecasting**:
   - Primary Algorithm: **LSTM (Long Short-Term Memory)** time-series sequence model
   - Comparison Models: Linear Regression, ARIMA, and RNN
   - Multi-horizon forecasting: Next 5, 10, and 24 time intervals
   - Evaluation Metrics: Mean Absolute Error (MAE), Root Mean Squared Error (RMSE), and Mean Absolute Percentage Error (MAPE)

4. **Security Anomaly Detection & Live Packet Simulator**:
   - Real-time flow predictor with visual risk badges (🟢 Normal, 🟠 Suspicious, 🔴 Malicious) and actionable mitigation advice.

5. **Interactive Glassmorphic Dashboard**:
   - Visualized with Chart.js line, bar, pie, and doughnut charts.

---

## 📁 Repository Structure

```
cn project/
├── app.py                     # Flask web server & REST API
├── requirements.txt           # Python dependencies
├── generate_dataset.py        # Realistic network dataset generator script
├── README.md                  # Detailed documentation
├── data/
│   └── sample_network_traffic.csv # Synthetic network dataset (1,200 records)
├── ml_engine/
│   ├── __init__.py
│   ├── preprocessing.py       # Data cleaning, missing values, encoding & StandardScaler
│   ├── feature_extraction.py  # Derived rates & statistical feature calculation
│   ├── classification.py     # Random Forest + 4 model evaluation pipeline
│   ├── forecasting.py        # LSTM time-series forecasting & metrics pipeline
│   └── test_ml.py            # Automated ML pipeline verification script
├── static/
│   ├── css/
│   │   └── style.css          # Custom dark glassmorphism theme styling
│   └── js/
│       └── app.js             # Chart.js integration, dynamic UI updates & API calls
└── templates/
    └── index.html             # Main single-page web dashboard application
```

---

## ⚙️ Installation & Running Locally

### Prerequisites
- Python 3.8+ installed on your system.

### Step 1: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 2: Generate Sample Dataset (Optional - Done Automatically)
```bash
python generate_dataset.py
```

### Step 3: Run Flask Application
```bash
python app.py
```

### Step 4: Open in Web Browser
Open your browser and navigate to:
```
http://127.0.0.1:5000
```

---

## 🛠️ Technology Stack

- **Backend**: Python 3, Flask
- **Machine Learning & Data Processing**: Scikit-Learn, Pandas, NumPy, Statsmodels, SciPy
- **Frontend**: HTML5, Vanilla Modern CSS, JavaScript (ES6+), Bootstrap 5, FontAwesome 6
- **Visualizations**: Chart.js 4.4

---

## 📊 Evaluation & Metrics Summary

- **Classification Models**:
  - **Random Forest Classifier**: Primary model achieving 100% test accuracy on multi-feature network flow parameters.
  - **Decision Tree, SVM, Naive Bayes, KNN**: Side-by-side performance comparison charts.

- **Forecasting Models**:
  - **LSTM**: Primary time-series model forecasting future bandwidth load and volume trends across 5, 10, and 24 steps with low MAE and RMSE.
