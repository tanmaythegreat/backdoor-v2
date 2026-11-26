// Instance types for dynamic on-demand container challenges

export interface InstanceResponse {
  instance_id: string; // Unique 12-character ID (e.g., "8f3b20a1c9e4")
  challenge_name: string; // Name of the challenge
  hosted_address: string; // Host/IP address where the container is deployed
  port: number[]; // Array of mapped ports (e.g., [31234])
  created_at: string; // ISO 8601 timestamp
  expires_at: string; // ISO 8601 timestamp when instance will be auto-killed
  ttl_seconds: number; // Remaining lifetime in seconds
}

export interface AdminInstanceResponse extends InstanceResponse {
  user_id: string; // ID of the user who owns the instance
  username: string; // Username of the owner
  container_id: string; // Docker container / project ID
  deployment_type: string; // e.g. "docker" or "docker_compose"
}

export type InstanceAction = 'spawn' | 'extend' | 'kill';
