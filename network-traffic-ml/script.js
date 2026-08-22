/**
 * NEURONET AI - Network Traffic Operations Center
 * Core Script Engine
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Global State ---
    let liveTrafficChart = null;
    let classRadarChart = null;
    let forecastChart = null;

    let currentAnomaly = null; // null | 'ddos' | 'portscan' | 'surge'
    let liveTimeIndex = 0;
    let logCounter = 1;

    // Default Scenarios Data for Forecasting
    const scenarios = {
        normal: {
            current: '72 Mbps',
            predicted: '88 Mbps',
            confidence: '96.4%',
            peak: 'NORMAL',
            peakColor: 'neon-cyan',
            insight: 'Network load is progressing normally. Expected +18% peak in evening hours. System health optimal.',
            labels: ['12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
            actualData: [62, 65, 68, 72, null, null, null],
            forecastData: [null, null, null, 72, 80, 88, 75]
        },
        surge: {
            current: '145 Mbps',
            predicted: '290 Mbps',
            confidence: '93.8%',
            peak: 'HIGH SURGE',
            peakColor: 'neon-purple',
            insight: 'Scheduled business data sync expected. Predicted bandwidth demand spikes up to 290 Mbps at 16:30 UTC.',
            labels: ['12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
            actualData: [65, 80, 110, 145, null, null, null],
            forecastData: [null, null, null, 145, 230, 290, 210]
        },
        attack: {
            current: '480 Mbps',
            predicted: '950 Mbps',
            confidence: '98.9%',
            peak: 'CRITICAL SPIKE',
            peakColor: 'neon-red',
            insight: 'WARNING: Volumetric DDoS attack pattern detected! LSTM forecaster projects bandwidth overflow exceeding 950 Mbps.',
            labels: ['12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
            actualData: [70, 75, 180, 480, null, null, null],
            forecastData: [null, null, null, 480, 780, 950, 890]
        }
    };

    // --- 1. HUD Clock ---
    function initClock() {
        const clockEl = document.getElementById('hud-clock');
        if (!clockEl) return;

        function updateTime() {
            const now = new Date();
            const hours = String(now.getUTCHours()).padStart(2, '0');
            const mins = String(now.getUTCMinutes()).padStart(2, '0');
            const secs = String(now.getUTCSeconds()).padStart(2, '0');
            clockEl.textContent = `${hours}:${mins}:${secs} UTC`;
        }
        updateTime();
        setInterval(updateTime, 1000);
    }

    // --- 2. Navigation & Mobile Menu ---
    function initNavigation() {
        const mobileToggle = document.querySelector('.mobile-toggle');
        const hudNav = document.querySelector('.hud-nav');
        const navLinks = document.querySelectorAll('.nav-link');

        if (mobileToggle && hudNav) {
            mobileToggle.addEventListener('click', () => {
                hudNav.classList.toggle('active');
            });
        }

        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const targetId = link.getAttribute('href');
                if (targetId && targetId.startsWith('#')) {
                    const targetSec = document.querySelector(targetId);
                    if (targetSec) {
                        e.preventDefault();
                        if (hudNav) hudNav.classList.remove('active');
                        targetSec.scrollIntoView({ behavior: 'smooth' });
                    }
                }
            });
        });

        // Scrollspy for active link
        const sections = document.querySelectorAll('section[id]');
        window.addEventListener('scroll', () => {
            let current = '';
            const scrollY = window.pageYOffset;
            sections.forEach(section => {
                const sectionTop = section.offsetTop - 120;
                const sectionHeight = section.offsetHeight;
                if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                    current = '#' + section.getAttribute('id');
                }
            });

            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === current) {
                    link.classList.add('active');
                }
            });
        });
    }

    // --- 3. Chart.js Common Config Helper ---
    function getChartTheme() {
        return {
            gridColor: 'rgba(0, 243, 255, 0.06)',
            textColor: '#64748b',
            fontFamily: "'Share Tech Mono', monospace"
        };
    }

    // --- 4. Real-time Live Traffic Chart ---
    function initLiveTrafficChart() {
        const ctx = document.getElementById('liveTrafficChart');
        if (!ctx) return;

        const initialLabels = [];
        const inData = [];
        const outData = [];
        const pktData = [];

        const now = new Date();
        for (let i = 12; i >= 0; i--) {
            const time = new Date(now.getTime() - i * 3000);
            const timeStr = `${String(time.getMinutes()).padStart(2, '0')}:${String(time.getSeconds()).padStart(2, '0')}`;
            initialLabels.push(timeStr);
            inData.push(Math.floor(40 + Math.random() * 20));
            outData.push(Math.floor(20 + Math.random() * 15));
            pktData.push(Math.floor(10 + Math.random() * 5));
        }

        const theme = getChartTheme();

        liveTrafficChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: initialLabels,
                datasets: [
                    {
                        label: 'Incoming (Mbps)',
                        data: inData,
                        borderColor: '#00f3ff',
                        backgroundColor: 'rgba(0, 243, 255, 0.08)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true,
                        pointRadius: 2,
                        pointHoverRadius: 5
                    },
                    {
                        label: 'Outgoing (Mbps)',
                        data: outData,
                        borderColor: '#bd00ff',
                        backgroundColor: 'rgba(189, 0, 255, 0.05)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true,
                        pointRadius: 2,
                        pointHoverRadius: 5
                    },
                    {
                        label: 'Packets (k/s)',
                        data: pktData,
                        borderColor: '#00ff66',
                        backgroundColor: 'transparent',
                        borderWidth: 1.5,
                        borderDash: [4, 4],
                        tension: 0.3,
                        pointRadius: 0
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 400 },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(5, 5, 8, 0.9)',
                        borderColor: 'rgba(0, 243, 255, 0.3)',
                        borderWidth: 1,
                        titleFont: { family: 'Orbitron' },
                        bodyFont: { family: 'Share Tech Mono' }
                    }
                },
                scales: {
                    x: {
                        grid: { color: theme.gridColor },
                        ticks: { color: theme.textColor, font: { family: theme.fontFamily, size: 10 } }
                    },
                    y: {
                        grid: { color: theme.gridColor },
                        ticks: { color: theme.textColor, font: { family: theme.fontFamily, size: 10 } },
                        beginAtZero: true
                    }
                }
            }
        });

        // Telemetry Stream Interval
        setInterval(updateTelemetryData, 1800);
    }

    function updateTelemetryData() {
        if (!liveTrafficChart) return;

        const now = new Date();
        const timeStr = `${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

        let inVal, outVal, pktVal;

        if (currentAnomaly === 'ddos') {
            inVal = Math.floor(450 + Math.random() * 80);
            outVal = Math.floor(180 + Math.random() * 40);
            pktVal = Math.floor(85 + Math.random() * 20);
        } else if (currentAnomaly === 'portscan') {
            inVal = Math.floor(80 + Math.random() * 20);
            outVal = Math.floor(40 + Math.random() * 15);
            pktVal = Math.floor(120 + Math.random() * 30);
        } else if (currentAnomaly === 'surge') {
            inVal = Math.floor(180 + Math.random() * 40);
            outVal = Math.floor(110 + Math.random() * 25);
            pktVal = Math.floor(35 + Math.random() * 10);
        } else {
            inVal = Math.floor(45 + Math.random() * 25);
            outVal = Math.floor(25 + Math.random() * 15);
            pktVal = Math.floor(12 + Math.random() * 4);
        }

        // Push new data point
        liveTrafficChart.data.labels.push(timeStr);
        liveTrafficChart.data.datasets[0].data.push(inVal);
        liveTrafficChart.data.datasets[1].data.push(outVal);
        liveTrafficChart.data.datasets[2].data.push(pktVal);

        // Limit data points length
        if (liveTrafficChart.data.labels.length > 15) {
            liveTrafficChart.data.labels.shift();
            liveTrafficChart.data.datasets[0].data.shift();
            liveTrafficChart.data.datasets[1].data.shift();
            liveTrafficChart.data.datasets[2].data.shift();
        }

        liveTrafficChart.update('none');

        // Update DOM Telemetry Cards
        const totalBw = (inVal + outVal).toFixed(1);
        const bandwidthEl = document.getElementById('val-bandwidth');
        const packetsEl = document.getElementById('val-packets');
        const latencyEl = document.getElementById('val-latency');
        const healthEl = document.getElementById('val-health');

        if (bandwidthEl) bandwidthEl.textContent = `${totalBw} Mbps`;
        if (packetsEl) packetsEl.textContent = (pktVal * 1000 + Math.floor(Math.random() * 300)).toLocaleString();
        
        if (latencyEl) {
            let lat = currentAnomaly === 'ddos' ? Math.floor(140 + Math.random() * 50) : Math.floor(14 + Math.random() * 8);
            latencyEl.textContent = `${lat} ms`;
        }

        if (healthEl) {
            let health = currentAnomaly === 'ddos' ? '42.1%' : (currentAnomaly ? '84.5%' : '98.6%');
            healthEl.textContent = health;
        }

        // Classification per min update
        const classRateEl = document.getElementById('class-rate');
        if (classRateEl) {
            const baseRate = currentAnomaly === 'ddos' ? 340000 : 86400;
            classRateEl.textContent = (baseRate + Math.floor(Math.random() * 2000)).toLocaleString();
        }
    }

    // --- 5. AI Classification Radar Chart ---
    function initClassificationRadar() {
        const ctx = document.getElementById('classRadarChart');
        if (!ctx) return;

        const theme = getChartTheme();

        classRadarChart = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['HTTP/S', 'DNS', 'FTP', 'SSH', 'Streaming', 'Gaming', 'VoIP'],
                datasets: [{
                    label: 'Traffic Distribution',
                    data: [75, 25, 10, 15, 60, 45, 30],
                    backgroundColor: 'rgba(0, 243, 255, 0.15)',
                    borderColor: '#00f3ff',
                    borderWidth: 2,
                    pointBackgroundColor: '#00f3ff',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#00f3ff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    r: {
                        angleLines: { color: 'rgba(0, 243, 255, 0.1)' },
                        grid: { color: 'rgba(0, 243, 255, 0.08)' },
                        pointLabels: {
                            color: '#94a3b8',
                            font: { family: theme.fontFamily, size: 10 }
                        },
                        ticks: { display: false },
                        suggestedMin: 0,
                        suggestedMax: 100
                    }
                }
            }
        });
    }

    // --- 6. LSTM Forecast Line Chart ---
    function initForecastChart() {
        const ctx = document.getElementById('forecastChart');
        if (!ctx) return;

        const theme = getChartTheme();
        const defaultData = scenarios.normal;

        forecastChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: defaultData.labels,
                datasets: [
                    {
                        label: 'Historical Bandwidth (Mbps)',
                        data: defaultData.actualData,
                        borderColor: '#00f3ff',
                        backgroundColor: 'rgba(0, 243, 255, 0.1)',
                        borderWidth: 2.5,
                        tension: 0.3,
                        fill: true,
                        pointRadius: 4,
                        pointBackgroundColor: '#00f3ff'
                    },
                    {
                        label: 'LSTM Predicted Horizon (Mbps)',
                        data: defaultData.forecastData,
                        borderColor: '#bd00ff',
                        backgroundColor: 'rgba(189, 0, 255, 0.08)',
                        borderWidth: 2.5,
                        borderDash: [6, 4],
                        tension: 0.3,
                        fill: true,
                        pointRadius: 4,
                        pointBackgroundColor: '#bd00ff'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        labels: {
                            color: '#e2e8f0',
                            font: { family: 'Rajdhani', size: 12 }
                        }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(5, 5, 8, 0.9)',
                        borderColor: 'rgba(189, 0, 255, 0.3)',
                        borderWidth: 1,
                        titleFont: { family: 'Orbitron' },
                        bodyFont: { family: 'Share Tech Mono' }
                    }
                },
                scales: {
                    x: {
                        grid: { color: theme.gridColor },
                        ticks: { color: theme.textColor, font: { family: theme.fontFamily, size: 11 } }
                    },
                    y: {
                        grid: { color: theme.gridColor },
                        ticks: { color: theme.textColor, font: { family: theme.fontFamily, size: 11 } },
                        beginAtZero: true
                    }
                }
            }
        });

        // Scenario Selector Click Listeners
        const scenBtns = document.querySelectorAll('.scen-btn');
        scenBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const scenKey = btn.getAttribute('data-scenario');
                if (scenarios[scenKey]) {
                    scenBtns.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    applyForecastScenario(scenKey);
                }
            });
        });
    }

    function applyForecastScenario(scenKey) {
        const scen = scenarios[scenKey];
        if (!scen || !forecastChart) return;

        // Update Forecast Chart Data
        forecastChart.data.labels = scen.labels;
        forecastChart.data.datasets[0].data = scen.actualData;
        forecastChart.data.datasets[1].data = scen.forecastData;

        if (scenKey === 'attack') {
            forecastChart.data.datasets[1].borderColor = '#ff0055';
            forecastChart.data.datasets[1].backgroundColor = 'rgba(255, 0, 85, 0.15)';
        } else if (scenKey === 'surge') {
            forecastChart.data.datasets[1].borderColor = '#bd00ff';
            forecastChart.data.datasets[1].backgroundColor = 'rgba(189, 0, 255, 0.12)';
        } else {
            forecastChart.data.datasets[1].borderColor = '#bd00ff';
            forecastChart.data.datasets[1].backgroundColor = 'rgba(189, 0, 255, 0.08)';
        }

        forecastChart.update();

        // Update HUD text elements
        const curEl = document.getElementById('forecast-current');
        const predEl = document.getElementById('forecast-predicted');
        const confEl = document.getElementById('forecast-confidence');
        const peakEl = document.getElementById('forecast-peak');
        const insightEl = document.getElementById('ai-insight-text');

        if (curEl) curEl.textContent = scen.current;
        if (predEl) predEl.textContent = scen.predicted;
        if (confEl) confEl.textContent = scen.confidence;
        
        if (peakEl) {
            peakEl.textContent = scen.peak;
            peakEl.className = `box-value ${scen.peakColor}`;
        }

        if (insightEl) insightEl.textContent = scen.insight;
    }

    // --- 7. Security Guardian & Anomaly Injector ---
    function initSecurityGuardian() {
        const btnDDoS = document.getElementById('btn-inject-ddos');
        const btnPortscan = document.getElementById('btn-inject-portscan');
        const btnSpike = document.getElementById('btn-inject-spike');
        const btnReset = document.getElementById('btn-inject-reset');

        const statusDot = document.querySelector('.status-dot');
        const statusText = document.querySelector('.status-text');

        if (btnDDoS) {
            btnDDoS.addEventListener('click', () => {
                currentAnomaly = 'ddos';
                addLogEntry('CRIT', 'ALERT: Volumetric DDoS flooding attack detected on Interface eno1!', 'danger');
                addLogEntry('WARN', 'Classification classifier re-routing malicious traffic to scrub node.', 'warning');
                
                if (statusDot && statusText) {
                    statusDot.className = 'status-dot anomaly-active';
                    statusText.textContent = 'CRITICAL THREAT DETECTED';
                    statusText.style.color = 'var(--magenta)';
                }

                // Automatically switch forecast view to attack scenario
                const attackBtn = document.querySelector('.scen-btn[data-scenario="attack"]');
                if (attackBtn) attackBtn.click();
            });
        }

        if (btnPortscan) {
            btnPortscan.addEventListener('click', () => {
                currentAnomaly = 'portscan';
                addLogEntry('WARN', 'SECURITY ALERT: Rapid sequential port scan detected from IP 192.168.1.104', 'warning');
                addLogEntry('INFO', 'Firewall dynamic ACL rule #849 generated automatically.', 'success');

                if (statusDot && statusText) {
                    statusDot.className = 'status-dot anomaly-active';
                    statusText.textContent = 'SUSPICIOUS ACTIVITY';
                    statusText.style.color = 'var(--hazard)';
                }
            });
        }

        if (btnSpike) {
            btnSpike.addEventListener('click', () => {
                currentAnomaly = 'surge';
                addLogEntry('INFO', 'TRAFFIC SURGE: High volume benign media streaming buffer initiated.', 'success');
                addLogEntry('INFO', 'LSTM model adjusts expected peak horizon.', 'success');

                const surgeBtn = document.querySelector('.scen-btn[data-scenario="surge"]');
                if (surgeBtn) surgeBtn.click();
            });
        }

        if (btnReset) {
            btnReset.addEventListener('click', () => {
                currentAnomaly = null;
                addLogEntry('INFO', 'OPERATIONS RESET: Anomalies cleared. System baseline restored.', 'success');
                
                if (statusDot && statusText) {
                    statusDot.className = 'status-dot online';
                    statusText.textContent = 'SYSTEM ONLINE';
                    statusText.style.color = '';
                }

                const normalBtn = document.querySelector('.scen-btn[data-scenario="normal"]');
                if (normalBtn) normalBtn.click();
            });
        }
    }

    function addLogEntry(badgeText, messageText, typeClass) {
        const terminal = document.getElementById('log-terminal');
        if (!terminal) return;

        const now = new Date();
        const timeStr = `[${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}]`;

        const logLine = document.createElement('div');
        logLine.className = `log-line ${typeClass}`;

        logLine.innerHTML = `
            <span class="log-time">${timeStr}</span>
            <span class="log-badge">${badgeText}</span>
            <span class="log-msg">${messageText}</span>
        `;

        terminal.appendChild(logLine);

        // Keep maximum 40 lines in log terminal
        while (terminal.children.length > 40) {
            terminal.removeChild(terminal.firstChild);
        }

        // Scroll to bottom
        terminal.scrollTop = terminal.scrollHeight;
    }

    // Dynamic log ticker every 10s
    setInterval(() => {
        if (!currentAnomaly) {
            const msgs = [
                '✓ Normal packet flow verified by XGBoost ensemble.',
                '✓ Latency baseline check: 18ms average across nodes.',
                '✓ LSTM predictive telemetry model synchronized.',
                '✓ Zero unauthorized payload signatures detected.'
            ];
            const randomMsg = msgs[Math.floor(Math.random() * msgs.length)];
            addLogEntry('INFO', randomMsg, 'success');
        }
    }, 10000);

    // --- Initialize All Components ---
    initClock();
    initNavigation();
    initLiveTrafficChart();
    initClassificationRadar();
    initForecastChart();
    initSecurityGuardian();

    console.log('⚡ NEURONET AI Systems Operations Center Initialized.');
});
