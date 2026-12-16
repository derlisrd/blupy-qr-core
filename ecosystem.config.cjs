module.exports = {
  apps: [
    {
      name: 'blupy-qr',
      cwd: './build',
      script: 'bin/server.js',
      instances: 2,
      exec_mode: 'cluster',
      watch: false,
      max_memory_restart: '512M',
      env_production: {
        NODE_ENV: 'production',
      },
      kill_timeout: 5000,
    },
  ],
}