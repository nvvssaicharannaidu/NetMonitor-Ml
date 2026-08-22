import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import os

def generate_sample_traffic(num_records=1200):
    np.random.seed(42)
    start_time = datetime(2026, 8, 22, 8, 0, 0)
    
    protocols = ['TCP', 'UDP', 'ICMP', 'HTTP', 'DNS']
    proto_weights = [0.45, 0.25, 0.10, 0.12, 0.08]
    
    internal_ips = [f'192.168.1.{i}' for i in range(10, 50)] + [f'10.0.0.{i}' for i in range(2, 20)]
    dest_servers = ['192.168.1.1', '192.168.1.2', '10.0.0.1', '172.16.0.5', '8.8.8.8']
    suspicious_external_ips = ['45.33.22.11', '185.220.101.5', '193.56.28.14', '103.253.145.2']
    
    normal_ports = [80, 443, 53, 22, 8080]
    suspicious_ports = [445, 3389, 23, 21, 1433, 3128]

    records = []
    
    # Generate time series with 10-second intervals for forecasting
    current_time = start_time
    
    for i in range(num_records):
        # Time increment (mostly 5-15 seconds)
        current_time += timedelta(seconds=int(np.random.choice([5, 10, 12, 15, 20])))
        
        # Decide category: 70% Normal, 18% Suspicious, 12% Malicious
        label_choice = np.random.choice(['Normal', 'Suspicious', 'Malicious'], p=[0.70, 0.18, 0.12])
        
        if label_choice == 'Normal':
            src_ip = np.random.choice(internal_ips)
            dst_ip = np.random.choice(dest_servers)
            protocol = np.random.choice(protocols, p=proto_weights)
            src_port = np.random.randint(1024, 65535)
            dst_port = np.random.choice(normal_ports)
            packet_size = int(np.random.normal(512, 150))
            packet_size = max(64, min(packet_size, 1500))
            flow_duration = round(float(np.random.uniform(0.1, 5.0)), 3)
            packet_count = np.random.randint(5, 150)
            bytes_transferred = packet_count * packet_size + np.random.randint(0, 500)
            
        elif label_choice == 'Suspicious':
            # E.g., Port scanning or unusual port access
            src_ip = np.random.choice(internal_ips + suspicious_external_ips)
            dst_ip = np.random.choice(dest_servers)
            protocol = np.random.choice(['TCP', 'UDP'])
            src_port = np.random.randint(1024, 65535)
            dst_port = np.random.choice(suspicious_ports)
            packet_size = int(np.random.uniform(64, 300))
            flow_duration = round(float(np.random.uniform(0.01, 1.5)), 3)
            packet_count = np.random.randint(1, 35)
            bytes_transferred = packet_count * packet_size
            
        else:  # Malicious
            # E.g., DDoS, SYN Flood, Huge exfiltration
            attack_type = np.random.choice(['DDoS', 'Exfiltration', 'SYN Flood'])
            src_ip = np.random.choice(suspicious_external_ips + internal_ips)
            dst_ip = np.random.choice(dest_servers[:2])
            
            if attack_type == 'DDoS':
                protocol = 'UDP'
                src_port = np.random.randint(1024, 65535)
                dst_port = 80
                packet_size = np.random.randint(1200, 1500)
                flow_duration = round(float(np.random.uniform(10.0, 30.0)), 3)
                packet_count = np.random.randint(1500, 5000)
                bytes_transferred = packet_count * packet_size
            elif attack_type == 'SYN Flood':
                protocol = 'TCP'
                src_port = np.random.randint(1024, 65535)
                dst_port = 443
                packet_size = 64
                flow_duration = round(float(np.random.uniform(0.001, 0.5)), 3)
                packet_count = np.random.randint(800, 3000)
                bytes_transferred = packet_count * packet_size
            else: # Exfiltration
                protocol = 'TCP'
                src_port = 443
                dst_port = 8080
                packet_size = 1460
                flow_duration = round(float(np.random.uniform(15.0, 45.0)), 3)
                packet_count = np.random.randint(2000, 6000)
                bytes_transferred = packet_count * packet_size + 50000

        records.append({
            'timestamp': current_time.strftime('%Y-%m-%d %H:%M:%S'),
            'source_ip': src_ip,
            'destination_ip': dst_ip,
            'protocol': protocol,
            'source_port': int(src_port),
            'destination_port': int(dst_port),
            'packet_size': int(packet_size),
            'flow_duration': max(0.001, float(flow_duration)),
            'packet_count': int(packet_count),
            'bytes_transferred': int(bytes_transferred),
            'traffic_label': label_choice
        })
        
    df = pd.DataFrame(records)
    
    os.makedirs('data', exist_ok=True)
    csv_path = os.path.join('data', 'sample_network_traffic.csv')
    df.to_csv(csv_path, index=False)
    print(f"Generated dataset with {len(df)} records saved to {csv_path}")

if __name__ == '__main__':
    generate_sample_traffic()
