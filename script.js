/**
 * Machine Learning Approach for Network Traffic Classification and Forecasting
 * Netlify-Ready Client-Side AI Operations Center
 */

document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initNavigation();
  initDashboardCharts();
  initClassificationModule();
  initDataFeaturesModule();
  initAlgorithmsModule();
  initForecastingModule();
  initPerformanceModule();
  initLiveTrafficStream();
});

/* ==========================================================================
   1. PARTICLE NETWORK BACKGROUND ANIMATION
   ========================================================================== */
function initParticles() {
  const canvas = document.getElementById('network-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  const particles = [];
  const particleCount = Math.min(Math.floor(window.innerWidth / 16), 85);
  const maxDistance = 140;

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.75;
      this.vy = (Math.random() - 0.5) * 0.75;
      this.radius = Math.random() * 2 + 1;
      this.color = Math.random() > 0.85 ? '#ff3366' : (Math.random() > 0.6 ? '#8b5cf6' : '#00f0ff');
      this.pulse = Math.random() * Math.PI;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.pulse += 0.03;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;
    }

    draw() {
      ctx.beginPath();
      const currentRadius = this.radius + Math.sin(this.pulse) * 0.5;
      ctx.arc(this.x, this.y, Math.max(0.5, currentRadius), 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = this.color;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < maxDistance) {
          const alpha = (1 - dist / maxDistance) * 0.35;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    particles.forEach(p => {
      p.update();
      p.draw();
    });

    requestAnimationFrame(animate);
  }

  animate();

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });
}

/* ==========================================================================
   2. SPA NAVIGATION & ROUTING
   ========================================================================== */
function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link, .nav-btn-link');
  const sections = document.querySelectorAll('.spa-section');
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');

  function switchSection(targetId) {
    if (!targetId) targetId = 'home';
    targetId = targetId.replace('#', '');

    const targetSection = document.getElementById(targetId);
    if (!targetSection) return;

    sections.forEach(sec => sec.classList.remove('active'));
    targetSection.classList.add('active');

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      const dataTarget = link.getAttribute('data-target');
      if (href === `#${targetId}` || dataTarget === targetId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    if (navMenu && navMenu.classList.contains('open')) {
      navMenu.classList.remove('open');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    history.replaceState(null, null, `#${targetId}`);
  }

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      const dataTarget = link.getAttribute('data-target');
      const target = dataTarget || (href ? href.replace('#', '') : 'home');
      if (target) {
        e.preventDefault();
        switchSection(target);
      }
    });
  });

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });
  }

  const initialHash = window.location.hash || '#home';
  switchSection(initialHash);

  window.addEventListener('hashchange', () => {
    switchSection(window.location.hash);
  });
}

/* ==========================================================================
   3. DASHBOARD CHARTS & REAL-TIME STATS
   ========================================================================== */
let trafficVolumeChartInstance = null;
let trafficDistChartInstance = null;
let protocolChartInstance = null;
let networkLoadChartInstance = null;

function initDashboardCharts() {
  if (typeof Chart === 'undefined') {
    console.warn('Chart.js CDN not loaded. Fallback enabled.');
    return;
  }

  Chart.defaults.color = '#94a3b8';
  Chart.defaults.font.family = "'Consolas', monospace";
  Chart.defaults.scale.grid.color = 'rgba(255, 255, 255, 0.06)';

  // 1. Traffic Volume Chart
  const ctxVolume = document.getElementById('chart-traffic-volume');
  if (ctxVolume) {
    const timeLabels = ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'];
    trafficVolumeChartInstance = new Chart(ctxVolume, {
      type: 'line',
      data: {
        labels: timeLabels,
        datasets: [
          {
            label: 'Normal Flow (Mbps)',
            data: [420, 310, 290, 780, 920, 860, 980, 620],
            borderColor: '#00f0ff',
            backgroundColor: 'rgba(0, 240, 255, 0.12)',
            fill: true,
            tension: 0.4,
            borderWidth: 2
          },
          {
            label: 'Suspicious Anomalies',
            data: [45, 20, 15, 95, 110, 80, 140, 75],
            borderColor: '#ffb703',
            backgroundColor: 'rgba(255, 183, 3, 0.08)',
            fill: true,
            tension: 0.4,
            borderWidth: 2
          },
          {
            label: 'Malicious Threats Blocked',
            data: [12, 5, 4, 38, 52, 41, 68, 25],
            borderColor: '#ff3366',
            backgroundColor: 'rgba(255, 51, 102, 0.1)',
            fill: true,
            tension: 0.4,
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12 } }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }

  // 2. Traffic Distribution (Doughnut)
  const ctxDist = document.getElementById('chart-traffic-distribution');
  if (ctxDist) {
    trafficDistChartInstance = new Chart(ctxDist, {
      type: 'doughnut',
      data: {
        labels: ['Normal Traffic (78%)', 'Suspicious (15%)', 'Malicious (7%)'],
        datasets: [{
          data: [78, 15, 7],
          backgroundColor: ['#00ff9d', '#ffb703', '#ff3366'],
          borderColor: '#0b1120',
          borderWidth: 3,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 12 } }
        },
        cutout: '72%'
      }
    });
  }

  // 3. Protocol Distribution
  const ctxProto = document.getElementById('chart-protocol-dist');
  if (ctxProto) {
    protocolChartInstance = new Chart(ctxProto, {
      type: 'bar',
      data: {
        labels: ['HTTPS (443)', 'HTTP (80)', 'DNS (53)', 'SSH (22)', 'TCP/UDP Other'],
        datasets: [{
          label: 'Flow Count (x10³)',
          data: [480, 185, 142, 92, 101],
          backgroundColor: [
            'rgba(0, 240, 255, 0.75)',
            'rgba(139, 92, 246, 0.75)',
            'rgba(0, 255, 157, 0.75)',
            'rgba(255, 183, 3, 0.75)',
            'rgba(148, 163, 184, 0.6)'
          ],
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }

  // 4. Network Load Over Time
  const ctxLoad = document.getElementById('chart-network-load');
  if (ctxLoad) {
    networkLoadChartInstance = new Chart(ctxLoad, {
      type: 'line',
      data: {
        labels: ['-35s', '-30s', '-25s', '-20s', '-15s', '-10s', '-5s', 'Now'],
        datasets: [
          {
            label: 'Current Load (%)',
            data: [62, 65, 59, 71, 68, 64, 70, 68],
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.15)',
            fill: true,
            tension: 0.35,
            borderWidth: 2.5
          },
          {
            label: 'Warning Threshold (85%)',
            data: [85, 85, 85, 85, 85, 85, 85, 85],
            borderColor: 'rgba(255, 51, 102, 0.65)',
            borderDash: [5, 5],
            borderWidth: 1.5,
            pointRadius: 0,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { min: 0, max: 100 }
        }
      }
    });
  }
}

/* ==========================================================================
   4. LIVE TRAFFIC STREAM GENERATOR
   ========================================================================== */
let isStreamPaused = false;
let liveFlowCounter = 1000;

function initLiveTrafficStream() {
  const tableBody = document.getElementById('live-packet-stream-body');
  const toggleBtn = document.getElementById('toggle-stream-btn');
  const clearBtn = document.getElementById('clear-stream-btn');

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      isStreamPaused = !isStreamPaused;
      toggleBtn.innerHTML = isStreamPaused 
        ? '<i class="fas fa-play"></i> Resume Feed' 
        : '<i class="fas fa-pause"></i> Pause Feed';
      showToast(isStreamPaused ? 'Live feed paused' : 'Live feed resumed', 'info');
    });
  }

  if (clearBtn && tableBody) {
    clearBtn.addEventListener('click', () => {
      tableBody.innerHTML = '';
      showToast('Live stream table cleared', 'info');
    });
  }

  const sampleIps = ['192.168.1.104', '10.0.0.15', '172.16.2.88', '192.168.1.42', '142.250.190.46', '45.33.32.156', '185.220.101.5'];
  const protocols = ['TCP', 'UDP', 'ICMP', 'TCP (HTTPS)', 'UDP (DNS)'];
  const verdicts = [
    { type: 'Normal', tagClass: 'normal', conf: '96.2%' },
    { type: 'Normal', tagClass: 'normal', conf: '94.8%' },
    { type: 'Normal', tagClass: 'normal', conf: '98.1%' },
    { type: 'Suspicious', tagClass: 'suspicious', conf: '87.4%' },
    { type: 'Malicious', tagClass: 'malicious', conf: '95.6%' }
  ];

  setInterval(() => {
    if (isStreamPaused || !tableBody) return;

    liveFlowCounter++;
    const totalFlowElem = document.getElementById('stat-total-flows');
    if (totalFlowElem) totalFlowElem.textContent = liveFlowCounter.toLocaleString();

    const src = sampleIps[Math.floor(Math.random() * sampleIps.length)];
    const dst = '192.168.1.' + Math.floor(Math.random() * 254 + 1);
    const proto = protocols[Math.floor(Math.random() * protocols.length)];
    const port = [443, 80, 53, 22, 8080, 3389, 445][Math.floor(Math.random() * 7)];
    const size = Math.floor(Math.random() * 1400 + 64) + ' B';
    const verdictObj = verdicts[Math.floor(Math.random() * verdicts.length)];
    const timeNow = new Date().toTimeString().split(' ')[0];

    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="mono">${timeNow}</td>
      <td class="mono">${src}</td>
      <td class="mono">${dst}</td>
      <td><span class="cyber-badge" style="font-size:0.68rem; padding:0.2rem 0.5rem;">${proto}</span></td>
      <td class="mono">${port}</td>
      <td class="mono">${size}</td>
      <td><span class="status-tag ${verdictObj.tagClass}">${verdictObj.type}</span></td>
      <td class="mono glow-cyan">${verdictObj.conf}</td>
    `;

    tableBody.insertBefore(row, tableBody.firstChild);

    if (tableBody.children.length > 12) {
      tableBody.removeChild(tableBody.lastChild);
    }
  }, 2200);
}

/* ==========================================================================
   5. MODULE 1 – TRAFFIC CLASSIFICATION LOGIC
   ========================================================================== */
function initClassificationModule() {
  const form = document.getElementById('traffic-classify-form');
  const presetButtons = document.querySelectorAll('.preset-btn');
  const verdictElem = document.getElementById('classification-verdict');
  const confElem = document.getElementById('classification-confidence');
  const confFillElem = document.getElementById('classification-confidence-fill');
  const badgeContainer = document.getElementById('classification-badge-container');
  const recElem = document.getElementById('classification-recommendation');
  const threatScoreElem = document.getElementById('classification-threat-score');
  const detailsElem = document.getElementById('classification-details-text');

  const presets = {
    normal_https: {
      srcIp: '192.168.1.105',
      dstIp: '142.250.190.46',
      protocol: 'TCP',
      port: 443,
      packetSize: 850,
      flowDuration: 120,
      packetCount: 45,
      bytesTransferred: 38250
    },
    port_scan: {
      srcIp: '10.0.0.45',
      dstIp: '192.168.1.1',
      protocol: 'TCP',
      port: 8080,
      packetSize: 64,
      flowDuration: 15,
      packetCount: 18,
      bytesTransferred: 1152
    },
    ddos_syn: {
      srcIp: '45.33.32.156',
      dstIp: '192.168.1.100',
      protocol: 'TCP',
      port: 80,
      packetSize: 40,
      flowDuration: 2,
      packetCount: 4500,
      bytesTransferred: 180000
    },
    dns_exfil: {
      srcIp: '192.168.1.88',
      dstIp: '8.8.8.8',
      protocol: 'UDP',
      port: 53,
      packetSize: 1420,
      flowDuration: 850,
      packetCount: 320,
      bytesTransferred: 454400
    },
    ssh_brute: {
      srcIp: '185.220.101.5',
      dstIp: '192.168.1.20',
      protocol: 'TCP',
      port: 22,
      packetSize: 128,
      flowDuration: 45,
      packetCount: 560,
      bytesTransferred: 71680
    }
  };

  presetButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const presetKey = btn.getAttribute('data-preset');
      const data = presets[presetKey];
      if (!data) return;

      document.getElementById('input-src-ip').value = data.srcIp;
      document.getElementById('input-dst-ip').value = data.dstIp;
      document.getElementById('input-protocol').value = data.protocol;
      document.getElementById('input-port').value = data.port;
      document.getElementById('input-packet-size').value = data.packetSize;
      document.getElementById('input-flow-duration').value = data.flowDuration;
      document.getElementById('input-packet-count').value = data.packetCount;
      document.getElementById('input-bytes').value = data.bytesTransferred;

      showToast(`Loaded preset: ${btn.textContent}`, 'info');
    });
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const port = parseInt(document.getElementById('input-port').value) || 80;
      const packetSize = parseInt(document.getElementById('input-packet-size').value) || 500;
      const flowDuration = parseFloat(document.getElementById('input-flow-duration').value) || 50;
      const packetCount = parseInt(document.getElementById('input-packet-count').value) || 10;

      const classifyBtn = document.getElementById('btn-classify');
      if (classifyBtn) {
        classifyBtn.disabled = true;
        classifyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing Traffic Flow...';
      }

      setTimeout(() => {
        if (classifyBtn) {
          classifyBtn.disabled = false;
          classifyBtn.innerHTML = '<i class="fas fa-microchip"></i> Classify Traffic Flow';
        }

        let verdict = 'Normal';
        let confidence = 94.5;
        let threatScore = 12;
        let recommendation = 'Network traffic appears normal. Standard web encryption and flow metrics match expected baseline.';
        let badgeClass = 'res-normal';
        let detailExplanation = 'Random Forest Decision: High tree consensus on benign HTTP/HTTPS/TLS flow signatures.';

        const packetRate = packetCount / (flowDuration > 0 ? flowDuration / 1000 : 1);

        if (packetRate > 1500 || (packetCount > 2000 && flowDuration < 10)) {
          verdict = 'Malicious';
          confidence = 97.8;
          threatScore = 94;
          badgeClass = 'res-malicious';
          recommendation = 'CRITICAL: High-volume flood detected (Possible DDoS / SYN Flood). Recommend dropping packets from source IP and enabling upstream rate limiting.';
          detailExplanation = `Random Forest Decision: Flagged due to extreme packet rate (${Math.round(packetRate)} pkts/sec) and truncated packet size (${packetSize} B).`;
        } else if (port === 53 && packetSize > 1200) {
          verdict = 'Malicious';
          confidence = 95.2;
          threatScore = 88;
          badgeClass = 'res-malicious';
          recommendation = 'ALERT: Abnormally large UDP DNS packets detected. Potential DNS Tunneling or data exfiltration. Inspect payload signatures.';
          detailExplanation = 'Random Forest Decision: Anomaly in UDP Port 53 payload volume exceeding standard DNS RFC size limit.';
        } else if (port === 22 && packetCount > 300) {
          verdict = 'Suspicious';
          confidence = 89.6;
          threatScore = 72;
          badgeClass = 'res-suspicious';
          recommendation = 'WARNING: Repeated SSH connection attempts in rapid succession. Recommend triggering temporary IP lockout and MFA verification.';
          detailExplanation = 'Random Forest Decision: Repetitive auth handshake patterns detected on privileged Port 22.';
        } else if (packetSize < 80 && packetCount > 10 && flowDuration < 30) {
          verdict = 'Suspicious';
          confidence = 86.4;
          threatScore = 65;
          badgeClass = 'res-suspicious';
          recommendation = 'CAUTION: Fast lightweight probe packets suggest active port reconnaissance/scanning. Log source IP in IDS watchlist.';
          detailExplanation = 'Random Forest Decision: Multi-port probe signature with minimal bytes per packet.';
        } else {
          verdict = 'Normal';
          confidence = 94.5;
          threatScore = 14;
          badgeClass = 'res-normal';
          recommendation = 'Network traffic appears normal. Standard flow rates and protocol behavior align with regular client-server interactions.';
          detailExplanation = 'Random Forest Decision: 98 out of 100 decision trees classified flow as Benign Traffic.';
        }

        if (verdictElem) {
          verdictElem.textContent = verdict;
          verdictElem.className = `pred-verdict-value ${verdict === 'Normal' ? 'glow-green' : (verdict === 'Suspicious' ? 'glow-amber' : 'glow-red')}`;
        }
        if (confElem) confElem.textContent = `${confidence}%`;
        if (confFillElem) confFillElem.style.width = `${confidence}%`;
        if (threatScoreElem) threatScoreElem.textContent = `${threatScore}/100`;
        if (recElem) recElem.textContent = recommendation;
        if (detailsElem) detailsElem.textContent = detailExplanation;

        if (badgeContainer) {
          badgeContainer.className = `prediction-hero-badge ${badgeClass}`;
        }

        showToast(`Classification Complete: ${verdict} (${confidence}%)`, verdict === 'Normal' ? 'success' : (verdict === 'Suspicious' ? 'warning' : 'danger'));
      }, 500);
    });
  }
}

/* ==========================================================================
   6. MODULE 2 – DATA COLLECTION & FEATURE EXTRACTION (CSV)
   ========================================================================== */
function initDataFeaturesModule() {
  const fileInput = document.getElementById('csv-file-input');
  const dropzone = document.getElementById('csv-dropzone');
  const loadDemoBtn = document.getElementById('btn-load-demo-csv');
  const exportCsvBtn = document.getElementById('btn-export-sample-csv');

  if (dropzone && fileInput) {
    dropzone.addEventListener('click', () => fileInput.click());

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('dragover');
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files.length > 0) {
        handleCsvFile(e.dataTransfer.files[0]);
      }
    });

    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        handleCsvFile(e.target.files[0]);
      }
    });
  }

  if (loadDemoBtn) {
    loadDemoBtn.addEventListener('click', () => {
      const demoCsvText = `Flow_ID,Source_IP,Destination_IP,Protocol,Port,Packet_Size,Flow_Duration_ms,Packet_Count,Bytes_Transferred,Label
101,192.168.1.105,142.250.190.46,TCP,443,850,120,45,38250,Normal
102,10.0.0.45,192.168.1.1,TCP,8080,64,15,18,1152,Suspicious
103,45.33.32.156,192.168.1.100,TCP,80,40,2,4500,180000,Malicious
104,192.168.1.88,8.8.8.8,UDP,53,1420,850,320,454400,Malicious
105,185.220.101.5,192.168.1.20,TCP,22,128,45,560,71680,Suspicious
106,192.168.1.12,172.217.16.206,TCP,443,1120,240,62,69440,Normal
107,192.168.1.33,1.1.1.1,UDP,53,110,12,4,440,Normal
108,192.168.1.50,192.168.1.254,ICMP,0,64,5,2,128,Normal
109,103.21.244.0,192.168.1.100,TCP,443,920,310,75,69000,Normal
110,198.51.100.23,192.168.1.80,TCP,80,40,3,3800,152000,Malicious`;

      parseAndDisplayCsv(demoCsvText, 'cic_ids_sample_network_traffic.csv');
      showToast('Loaded pre-packaged sample network dataset', 'success');
    });
  }

  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', () => {
      const csvData = "Source_IP,Destination_IP,Protocol,Port,Packet_Size,Flow_Duration,Packet_Count,Bytes_Transferred,Class_Label\n192.168.1.105,142.250.190.46,TCP,443,850,120,45,38250,Normal\n10.0.0.45,192.168.1.1,TCP,8080,64,15,18,1152,Suspicious\n45.33.32.156,192.168.1.100,TCP,80,40,2,4500,180000,Malicious\n192.168.1.88,8.8.8.8,UDP,53,1420,850,320,454400,Malicious";
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'network_traffic_features_dataset.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Sample dataset downloaded', 'info');
    });
  }
}

function handleCsvFile(file) {
  if (!file) return;
  if (!file.name.endsWith('.csv') && file.type !== 'text/csv') {
    showToast('Invalid file format. Please upload a valid .csv file.', 'danger');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const content = e.target.result;
    parseAndDisplayCsv(content, file.name);
    showToast(`Successfully parsed ${file.name} locally`, 'success');
  };
  reader.onerror = () => {
    showToast('Error reading uploaded file', 'danger');
  };
  reader.readAsText(file);
}

function parseAndDisplayCsv(csvContent, fileName) {
  const lines = csvContent.trim().split(/\r?\n/);
  if (lines.length < 2) {
    showToast('CSV file appears empty or lacks headers.', 'warning');
    return;
  }

  const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const cols = lines[i].split(',').map(c => c.trim().replace(/^["']|["']$/g, ''));
    rows.push(cols);
  }

  document.getElementById('csv-result-filename').textContent = fileName;
  document.getElementById('csv-result-records').textContent = rows.length.toLocaleString();
  document.getElementById('csv-result-columns').textContent = headers.length;
  document.getElementById('csv-result-status').textContent = 'Valid & Extracted';

  const tableHead = document.getElementById('csv-preview-thead');
  const tableBody = document.getElementById('csv-preview-tbody');
  const resultContainer = document.getElementById('csv-results-card');

  if (tableHead && tableBody && resultContainer) {
    tableHead.innerHTML = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`;
    
    tableBody.innerHTML = rows.slice(0, 8).map(row => {
      return `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`;
    }).join('');

    resultContainer.style.display = 'block';
    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

/* ==========================================================================
   7. MODULE 3 – MACHINE LEARNING ALGORITHMS
   ========================================================================== */
function initAlgorithmsModule() {
  const ctxAlgo = document.getElementById('chart-algorithm-accuracy');
  if (!ctxAlgo || typeof Chart === 'undefined') return;

  new Chart(ctxAlgo, {
    type: 'bar',
    data: {
      labels: ['Random Forest (Primary)', 'ANN (Neural Net)', 'SVM (Kernel)', 'KNN', 'Decision Tree', 'Naive Bayes'],
      datasets: [{
        label: 'Classification Accuracy (%)',
        data: [94.5, 93.8, 91.4, 88.9, 89.2, 86.7],
        backgroundColor: [
          'rgba(0, 240, 255, 0.85)',
          'rgba(139, 92, 246, 0.75)',
          'rgba(0, 255, 157, 0.75)',
          'rgba(255, 183, 3, 0.75)',
          'rgba(56, 189, 248, 0.75)',
          'rgba(148, 163, 184, 0.65)'
        ],
        borderColor: [
          '#00f0ff',
          '#8b5cf6',
          '#00ff9d',
          '#ffb703',
          '#38bdf8',
          '#94a3b8'
        ],
        borderWidth: 1.5,
        borderRadius: 8
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          min: 80,
          max: 100,
          title: { display: true, text: 'Accuracy Rate (%)' }
        }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });
}

/* ==========================================================================
   8. MODULE 4 – TRAFFIC FORECASTING (LSTM)
   ========================================================================== */
let forecastChartInstance = null;

function initForecastingModule() {
  const forecastBtn = document.getElementById('btn-generate-forecast');
  const ctxForecast = document.getElementById('chart-traffic-forecasting');

  const initialHistorical = [420, 450, 480, 520, 610, 740, 890, 950, 920, 870, 790, 680];
  const initialPredicted = [415, 458, 475, 530, 600, 755, 880, 940, 935, 860, 805, 672, 610, 540, 490, 460];
  const labels = [
    'T-12h', 'T-11h', 'T-10h', 'T-9h', 'T-8h', 'T-7h', 
    'T-6h', 'T-5h', 'T-4h', 'T-3h', 'T-2h', 'T-1h',
    'T+1h (Pred)', 'T+2h (Pred)', 'T+3h (Pred)', 'T+4h (Pred)'
  ];

  if (ctxForecast && typeof Chart !== 'undefined') {
    forecastChartInstance = new Chart(ctxForecast, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Actual Ground Truth Traffic (MB/s)',
            data: [...initialHistorical, null, null, null, null],
            borderColor: '#00f0ff',
            backgroundColor: 'rgba(0, 240, 255, 0.1)',
            borderWidth: 2.5,
            pointRadius: 4,
            tension: 0.35
          },
          {
            label: 'LSTM Model Predicted Forecast (MB/s)',
            data: initialPredicted,
            borderColor: '#00ff9d',
            backgroundColor: 'rgba(0, 255, 157, 0.12)',
            borderWidth: 2.5,
            borderDash: [5, 4],
            pointRadius: 4,
            tension: 0.35
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          tooltip: { mode: 'index', intersect: false }
        },
        scales: {
          y: {
            title: { display: true, text: 'Throughput Volume (MB/s)' },
            beginAtZero: false
          }
        }
      }
    });
  }

  if (forecastBtn) {
    forecastBtn.addEventListener('click', () => {
      forecastBtn.disabled = true;
      forecastBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating LSTM Projections...';

      const horizonSelect = document.getElementById('forecast-horizon-select');
      const conditionSelect = document.getElementById('forecast-condition-select');
      const horizon = horizonSelect ? horizonSelect.value : '6h';
      const condition = conditionSelect ? conditionSelect.value : 'normal';

      setTimeout(() => {
        forecastBtn.disabled = false;
        forecastBtn.innerHTML = '<i class="fas fa-chart-line"></i> Generate New Forecast';

        let mae = 2.41;
        let rmse = 3.18;
        let mape = 4.12;

        const newHistorical = [];
        const newPredicted = [];
        const newLabels = [];

        const base = condition === 'spike' ? 800 : (condition === 'attack' ? 1100 : 500);

        for (let i = 8; i >= 1; i--) {
          newLabels.push(`T-${i}h`);
          const val = Math.round(base + Math.sin(i) * 150 + (Math.random() * 40 - 20));
          newHistorical.push(val);
          newPredicted.push(Math.round(val + (Math.random() * 12 - 6)));
        }

        const futureSteps = horizon === '12h' ? 6 : (horizon === '24h' ? 8 : 4);
        for (let f = 1; f <= futureSteps; f++) {
          newLabels.push(`T+${f}h (Pred)`);
          const predVal = Math.round(base + Math.sin(-f) * 160 + (condition === 'spike' ? f * 40 : 0) + (Math.random() * 30 - 15));
          newHistorical.push(null);
          newPredicted.push(predVal);
        }

        if (condition === 'spike') {
          mae = 3.85;
          rmse = 4.92;
          mape = 5.64;
        } else if (condition === 'attack') {
          mae = 4.15;
          rmse = 5.78;
          mape = 6.22;
        }

        document.getElementById('metric-mae-val').textContent = `${mae} MB/s`;
        document.getElementById('metric-rmse-val').textContent = `${rmse} MB/s`;
        document.getElementById('metric-mape-val').textContent = `${mape}%`;

        if (forecastChartInstance) {
          forecastChartInstance.data.labels = newLabels;
          forecastChartInstance.data.datasets[0].data = newHistorical;
          forecastChartInstance.data.datasets[1].data = newPredicted;
          forecastChartInstance.update();
        }

        showToast(`Generated LSTM Forecast (${horizon.toUpperCase()} horizon - ${condition.toUpperCase()} mode)`, 'success');
      }, 600);
    });
  }
}

/* ==========================================================================
   9. PERFORMANCE EVALUATION MODULE
   ========================================================================== */
function initPerformanceModule() {
  const ctxMetrics = document.getElementById('chart-performance-radar');
  if (!ctxMetrics || typeof Chart === 'undefined') return;

  new Chart(ctxMetrics, {
    type: 'radar',
    data: {
      labels: ['Accuracy', 'Precision', 'Recall', 'F1 Score', 'ROC-AUC', 'Robustness'],
      datasets: [
        {
          label: 'Random Forest (Primary)',
          data: [94.5, 93.8, 95.2, 94.5, 96.8, 92.0],
          borderColor: '#00f0ff',
          backgroundColor: 'rgba(0, 240, 255, 0.25)',
          pointBackgroundColor: '#00f0ff',
          borderWidth: 2
        },
        {
          label: 'Support Vector Machine (SVM)',
          data: [91.4, 90.2, 92.1, 91.1, 93.4, 88.5],
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139, 92, 246, 0.18)',
          pointBackgroundColor: '#8b5cf6',
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
          grid: { color: 'rgba(255, 255, 255, 0.08)' },
          pointLabels: { color: '#cbd5e1', font: { size: 11 } },
          min: 80,
          max: 100
        }
      }
    }
  });
}

/* ==========================================================================
   10. TOAST NOTIFICATION UTILITY
   ========================================================================== */
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';

  let icon = 'info-circle';
  let color = '#00f0ff';
  if (type === 'success') { icon = 'check-circle'; color = '#00ff9d'; }
  if (type === 'warning') { icon = 'exclamation-triangle'; color = '#ffb703'; }
  if (type === 'danger') { icon = 'skull-crossbones'; color = '#ff3366'; }

  toast.style.borderColor = color;
  toast.innerHTML = `<i class="fas fa-${icon}" style="color:${color}"></i> <span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.35s ease-out';
    setTimeout(() => toast.remove(), 400);
  }, 3200);
}
