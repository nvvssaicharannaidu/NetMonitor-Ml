// Global state and Chart instances
let charts = {};
let currentAnalysisData = null;

document.addEventListener('DOMContentLoaded', () => {
    // Load initial sample data on page load
    loadDemoDataset();
    setupDropzone();
});

// Tab Switching
function showTab(tabId) {
    document.querySelectorAll('.tab-page').forEach(tab => tab.style.display = 'none');
    document.querySelectorAll('.nav-link-custom').forEach(link => link.classList.remove('active'));

    const targetTab = document.getElementById(`tab-${tabId}`);
    if (targetTab) {
        targetTab.style.display = 'block';
    }

    const activeLink = document.querySelector(`.nav-link-custom[onclick="showTab('${tabId}')"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

// Load Demo Dataset
async function loadDemoDataset() {
    updateStatus('Loading sample dataset...', 'warning');
    try {
        const response = await fetch('/api/dataset/sample');
        const data = await response.json();
        if (data.status === 'success') {
            currentAnalysisData = data.analysis;
            renderAllComponents(data);
            updateStatus('Sample Data Loaded', 'success');
        } else {
            alert('Error loading sample dataset: ' + data.message);
            updateStatus('Error', 'danger');
        }
    } catch (err) {
        console.error(err);
        updateStatus('Server Error', 'danger');
    }
}

// Update Status Badge
function updateStatus(msg, type) {
    const ind = document.getElementById('status-indicator');
    if (ind) {
        ind.textContent = msg;
        ind.className = `text-${type}`;
    }
}

// Render All UI Dashboard & Module Components
function renderAllComponents(apiData) {
    const analysis = apiData.analysis || {};
    
    // 1. KPI Cards
    document.getElementById('kpi-total-flows').textContent = analysis.total_flows || 0;
    document.getElementById('kpi-normal-pct').textContent = (analysis.normal_pct || 0) + '%';
    document.getElementById('kpi-suspicious-pct').textContent = (analysis.suspicious_pct || 0) + '%';
    document.getElementById('kpi-malicious-pct').textContent = (analysis.malicious_pct || 0) + '%';
    document.getElementById('kpi-accuracy').textContent = (analysis.classification_accuracy || 0) + '%';
    document.getElementById('kpi-current-load').textContent = (analysis.current_load_mb || 0) + ' MB';
    document.getElementById('kpi-predicted-load').textContent = (analysis.predicted_next_load_mb || 0) + ' MB';

    // 2. Preprocessing & Raw Table Preview
    renderPreprocessingLogs(analysis.preprocessing_summary);
    renderRawTable(apiData.sample_data || []);

    // 3. Extracted Features Table
    if (analysis.feature_info) {
        renderFeaturesTable(analysis.feature_info.table_sample || []);
    }

    // 4. Classification Metrics & Confusion Matrix
    if (analysis.classification) {
        const primary = analysis.classification.primary_metrics || {};
        document.getElementById('clf-accuracy').textContent = (primary.accuracy || 0) + '%';
        document.getElementById('clf-precision').textContent = (primary.precision || 0) + '%';
        document.getElementById('clf-recall').textContent = (primary.recall || 0) + '%';
        document.getElementById('clf-f1').textContent = (primary.f1_score || 0) + '%';

        renderConfusionMatrix(primary.confusion_matrix || [], analysis.classification.class_labels || []);
        renderFeatureImportanceChart(analysis.classification.feature_importances || []);
        renderClassifierComparisonChart(analysis.classification.model_comparisons || {});
    }

    // 5. Forecasting Metrics & Charts
    if (analysis.forecasting) {
        const fc = analysis.forecasting;
        const lstmMetrics = (fc.model_comparisons && fc.model_comparisons.LSTM) || {};
        document.getElementById('forecast-mae').textContent = lstmMetrics.MAE || 0;
        document.getElementById('forecast-rmse').textContent = lstmMetrics.RMSE || 0;
        document.getElementById('forecast-mape').textContent = (lstmMetrics.MAPE || 0) + '%';

        renderForecastingMainChart(fc.actual_vs_predicted || {}, fc.horizon_forecast || []);
        renderDashboardForecastChart(fc.actual_vs_predicted || {});
        renderForecastingComparisonChart(fc.model_comparisons || {});
    }

    // 6. Distribution Charts
    renderTrafficDistributionPie(analysis.normal_pct, analysis.suspicious_pct, analysis.malicious_pct);
    renderProtocolDistributionChart(analysis.protocol_distribution || {});
    renderPortDistributionChart(analysis.port_distribution || {});
}

// Preprocessing Logs Render
function renderPreprocessingLogs(summary) {
    const logBox = document.getElementById('preprocess-logs');
    if (!summary || !summary.logs) {
        logBox.textContent = 'No logs available.';
        return;
    }
    logBox.innerHTML = summary.logs.map(log => `<div>> ${log}</div>`).join('');
}

// Raw Table Render
function renderRawTable(rows) {
    const tbody = document.querySelector('#table-raw-preview tbody');
    tbody.innerHTML = rows.map(r => `
        <tr>
            <td>${r.timestamp || ''}</td>
            <td>${r.source_ip || ''}</td>
            <td>${r.destination_ip || ''}</td>
            <td><span class="badge bg-secondary">${r.protocol || ''}</span></td>
            <td>${r.source_port || ''}</td>
            <td>${r.destination_port || ''}</td>
            <td>${r.packet_size || 0}</td>
            <td>${r.flow_duration || 0}</td>
            <td>${r.packet_count || 0}</td>
            <td>${r.bytes_transferred || 0}</td>
            <td>${getBadgeHTML(r.traffic_label)}</td>
        </tr>
    `).join('');
}

// Features Table Render
function renderFeaturesTable(rows) {
    const tbody = document.querySelector('#table-features tbody');
    tbody.innerHTML = rows.map(r => `
        <tr>
            <td>${r.timestamp || ''}</td>
            <td>${r.source_ip || ''}</td>
            <td>${r.destination_ip || ''}</td>
            <td><span class="badge bg-dark border border-info text-info">${r.protocol || ''}</span></td>
            <td>${r.destination_port || ''}</td>
            <td>${r.flow_duration || 0}</td>
            <td>${r.packet_count || 0}</td>
            <td>${r.bytes_transferred || 0}</td>
            <td class="text-info fw-bold">${r.flow_rate_mbps || 0}</td>
            <td>${r.packets_per_sec || 0}</td>
            <td>${r.avg_packet_size || 0}</td>
            <td>${getBadgeHTML(r.traffic_label)}</td>
        </tr>
    `).join('');
}

function getBadgeHTML(label) {
    if (label === 'Normal') return '<span class="badge-normal">🟢 Normal</span>';
    if (label === 'Suspicious') return '<span class="badge-suspicious">🟠 Suspicious</span>';
    if (label === 'Malicious') return '<span class="badge-malicious">🔴 Malicious</span>';
    return `<span class="badge bg-secondary">${label}</span>`;
}

// Confusion Matrix Render
function renderConfusionMatrix(matrix, classLabels) {
    const grid = document.getElementById('confusion-matrix-grid');
    if (!matrix || matrix.length === 0) {
        grid.innerHTML = '<div class="text-muted">No matrix available</div>';
        return;
    }
    const labels = (classLabels && classLabels.length > 0) ? classLabels : ['Normal', 'Suspicious', 'Malicious'];
    let html = '';
    const numRows = matrix.length;
    for (let r = 0; r < numRows; r++) {
        const numCols = matrix[r] ? matrix[r].length : 0;
        for (let c = 0; c < numCols; c++) {
            const val = matrix[r][c] !== undefined ? matrix[r][c] : 0;
            const trueLbl = labels[r] || `Class ${r}`;
            const predLbl = labels[c] || `Class ${c}`;
            html += `
                <div class="matrix-cell">
                    <div class="matrix-val">${val}</div>
                    <div class="matrix-lbl">True: ${trueLbl} | Pred: ${predLbl}</div>
                </div>
            `;
        }
    }
    grid.innerHTML = html;
}

// Chart Renderers using Chart.js
function destroyChart(id) {
    if (charts[id]) {
        charts[id].destroy();
    }
}

function renderTrafficDistributionPie(norm, susp, mal) {
    destroyChart('pie');
    const ctx = document.getElementById('chart-dashboard-pie');
    if (!ctx) return;

    charts['pie'] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Normal', 'Suspicious', 'Malicious'],
            datasets: [{
                data: [norm || 0, susp || 0, mal || 0],
                backgroundColor: ['#22c55e', '#f59e0b', '#ef4444'],
                borderWidth: 2,
                borderColor: '#0f172a'
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { labels: { color: '#94a3b8' } } }
        }
    });
}

function renderProtocolDistributionChart(protoDist) {
    destroyChart('protocol');
    const ctx = document.getElementById('chart-dashboard-protocol');
    if (!ctx) return;

    const labels = Object.keys(protoDist);
    const data = Object.values(protoDist);

    charts['protocol'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Flow Count',
                data: data,
                backgroundColor: '#38bdf8',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            },
            plugins: { legend: { display: false } }
        }
    });
}

function renderPortDistributionChart(portDist) {
    destroyChart('ports');
    const ctx = document.getElementById('chart-dashboard-ports');
    if (!ctx) return;

    const labels = Object.keys(portDist).map(p => `Port ${p}`);
    const data = Object.values(portDist);

    charts['ports'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Traffic Volume',
                data: data,
                backgroundColor: '#a855f7',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            },
            plugins: { legend: { display: false } }
        }
    });
}

function renderDashboardForecastChart(actualVsPred) {
    destroyChart('dash-forecast');
    const ctx = document.getElementById('chart-dashboard-forecast');
    if (!ctx) return;

    const actuals = actualVsPred.actual_slice || [];
    const lstmPreds = actualVsPred.lstm_predicted || [];
    const labels = actuals.map((_, i) => `T-${actuals.length - i}`);

    charts['dash-forecast'] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Actual Traffic Load (MB)',
                    data: actuals,
                    borderColor: '#38bdf8',
                    backgroundColor: 'rgba(56, 189, 248, 0.1)',
                    fill: true,
                    tension: 0.3
                },
                {
                    label: 'LSTM Predicted Load (MB)',
                    data: lstmPreds,
                    borderColor: '#a855f7',
                    borderDash: [5, 5],
                    tension: 0.3
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            },
            plugins: { legend: { labels: { color: '#f8fafc' } } }
        }
    });
}

function renderFeatureImportanceChart(importances) {
    destroyChart('feat-imp');
    const ctx = document.getElementById('chart-feature-importance');
    if (!ctx) return;

    const labels = importances.map(i => i.feature);
    const data = importances.map(i => i.importance);

    charts['feat-imp'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Importance %',
                data: data,
                backgroundColor: '#06b6d4',
                borderRadius: 6
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            },
            plugins: { legend: { display: false } }
        }
    });
}

function renderForecastingMainChart(actualVsPred, futureForecast) {
    destroyChart('forecast-main');
    const ctx = document.getElementById('chart-forecasting-main');
    if (!ctx) return;

    const actuals = actualVsPred.actual_slice || [];
    const lstmPreds = actualVsPred.lstm_predicted || [];

    const labels = [
        ...actuals.map((_, i) => `Hist ${i+1}`),
        ...futureForecast.map((_, i) => `Future +${i+1}`)
    ];

    const actualSeries = [...actuals, ...Array(futureForecast.length).fill(null)];
    const lstmSeries = [...Array(actuals.length - lstmPreds.length).fill(null), ...lstmPreds, ...futureForecast];

    charts['forecast-main'] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Historical Actual Traffic (MB)',
                    data: actualSeries,
                    borderColor: '#38bdf8',
                    backgroundColor: 'rgba(56, 189, 248, 0.15)',
                    fill: true,
                    tension: 0.3
                },
                {
                    label: 'LSTM Multi-Horizon Forecast (MB)',
                    data: lstmSeries,
                    borderColor: '#22c55e',
                    backgroundColor: 'rgba(34, 197, 94, 0.15)',
                    borderWidth: 3,
                    tension: 0.3
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            },
            plugins: { legend: { labels: { color: '#f8fafc' } } }
        }
    });
}

function renderClassifierComparisonChart(modelsComp) {
    destroyChart('clf-comp');
    const ctx = document.getElementById('chart-classifier-comparison');
    if (!ctx) return;

    const modelNames = Object.keys(modelsComp);
    const accuracyData = modelNames.map(m => modelsComp[m].accuracy);
    const precisionData = modelNames.map(m => modelsComp[m].precision);
    const f1Data = modelNames.map(m => modelsComp[m].f1_score);

    charts['clf-comp'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: modelNames,
            datasets: [
                { label: 'Accuracy %', data: accuracyData, backgroundColor: '#38bdf8' },
                { label: 'Precision %', data: precisionData, backgroundColor: '#22c55e' },
                { label: 'F1-Score %', data: f1Data, backgroundColor: '#a855f7' }
            ]
        },
        options: {
            responsive: true,
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            },
            plugins: { legend: { labels: { color: '#f8fafc' } } }
        }
    });
}

function renderForecastingComparisonChart(fcModelsComp) {
    destroyChart('fc-comp');
    const ctx = document.getElementById('chart-forecasting-comparison');
    if (!ctx) return;

    const modelNames = Object.keys(fcModelsComp);
    const maeData = modelNames.map(m => fcModelsComp[m].MAE);

    charts['fc-comp'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: modelNames,
            datasets: [{
                label: 'Mean Absolute Error (MAE)',
                data: maeData,
                backgroundColor: ['#0284c7', '#f59e0b', '#a855f7', '#22c55e'],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            scales: {
                x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            },
            plugins: { legend: { display: false } }
        }
    });
}

// Trigger Classification
async function triggerClassification() {
    updateStatus('Training classification models...', 'warning');
    try {
        const response = await fetch('/api/classify', { method: 'POST' });
        const data = await response.json();
        if (data.status === 'success') {
            const clf = data.classification;
            document.getElementById('clf-accuracy').textContent = clf.primary_metrics.accuracy + '%';
            document.getElementById('clf-precision').textContent = clf.primary_metrics.precision + '%';
            document.getElementById('clf-recall').textContent = clf.primary_metrics.recall + '%';
            document.getElementById('clf-f1').textContent = clf.primary_metrics.f1_score + '%';

            renderConfusionMatrix(clf.primary_metrics.confusion_matrix, clf.class_labels || []);
            renderFeatureImportanceChart(clf.feature_importances);
            renderClassifierComparisonChart(clf.model_comparisons);
            updateStatus('Classification Complete', 'success');
        }
    } catch (e) {
        console.error(e);
        updateStatus('Error classifying', 'danger');
    }
}

// Trigger Forecasting
async function triggerForecasting() {
    const horizon = document.getElementById('forecast-horizon-select').value;
    updateStatus(`Training LSTM for horizon ${horizon}...`, 'warning');
    try {
        const response = await fetch('/api/forecast', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ horizon: parseInt(horizon) })
        });
        const data = await response.json();
        if (data.status === 'success') {
            const fc = data.forecasting;
            const lstmMetrics = fc.model_comparisons.LSTM;
            document.getElementById('forecast-mae').textContent = lstmMetrics.MAE;
            document.getElementById('forecast-rmse').textContent = lstmMetrics.RMSE;
            document.getElementById('forecast-mape').textContent = lstmMetrics.MAPE + '%';

            renderForecastingMainChart(fc.actual_vs_predicted, fc.horizon_forecast);
            renderForecastingComparisonChart(fc.model_comparisons);
            updateStatus('Forecasting Complete', 'success');
        }
    } catch (e) {
        console.error(e);
        updateStatus('Error forecasting', 'danger');
    }
}

// Live Packet Simulator
async function runSinglePrediction() {
    const payload = {
        protocol: document.getElementById('sim-protocol').value,
        source_port: document.getElementById('sim-src-port').value,
        destination_port: document.getElementById('sim-dst-port').value,
        packet_size: document.getElementById('sim-pkt-size').value,
        flow_duration: document.getElementById('sim-duration').value,
        packet_count: document.getElementById('sim-pkt-count').value,
        bytes_transferred: document.getElementById('sim-bytes').value
    };

    try {
        const response = await fetch('/api/predict_single', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (data.status === 'success') {
            document.getElementById('sim-badge').innerHTML = data.risk_badge;
            document.getElementById('sim-recommendation').textContent = data.recommendation;
            document.getElementById('sim-rate').textContent = data.metrics.flow_rate_mbps + ' Mbps';
            document.getElementById('sim-pps').textContent = data.metrics.packet_rate + ' pps';
        }
    } catch (e) {
        console.error(e);
    }
}

// Drag & Drop Setup
function setupDropzone() {
    const dz = document.getElementById('dropzone');
    if (!dz) return;
    dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('dragover'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
    dz.addEventListener('drop', (e) => {
        e.preventDefault();
        dz.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
            document.getElementById('file-input').files = e.dataTransfer.files;
            handleFileSelect({ target: { files: e.dataTransfer.files } });
        }
    });
}

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        document.getElementById('file-info').textContent = `Selected: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    }
}

async function uploadDatasetFile() {
    const fileInput = document.getElementById('file-input');
    if (!fileInput.files || fileInput.files.length === 0) {
        alert('Please select a CSV file first.');
        return;
    }

    const formData = new FormData();
    formData.append('file', fileInput.files[0]);

    updateStatus('Uploading CSV...', 'warning');
    try {
        const response = await fetch('/api/dataset/upload', {
            method: 'POST',
            body: formData
        });
        const data = await response.json();
        if (data.status === 'success') {
            currentAnalysisData = data.analysis;
            renderAllComponents(data);
            updateStatus('Dataset Processed Successfully', 'success');
            alert(`Uploaded dataset with ${data.record_count} records processed!`);
        } else {
            alert('Upload error: ' + data.message);
            updateStatus('Error', 'danger');
        }
    } catch (e) {
        console.error(e);
        updateStatus('Upload failed', 'danger');
    }
}

function refreshDashboard() {
    if (currentAnalysisData) {
        renderAllComponents({ analysis: currentAnalysisData });
    } else {
        loadDemoDataset();
    }
}

function downloadReport() {
    if (!currentAnalysisData) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentAnalysisData, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", "network_ml_report.json");
    document.body.appendChild(dlAnchorElem);
    dlAnchorElem.click();
    dlAnchorElem.remove();
}
