#!/bin/bash

# Server Backup Management System - Ubuntu Deployment Script
# This script automates the deployment process on Ubuntu

set -e

echo "🚀 Starting Server Backup Management System Deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   print_error "This script should not be run as root for security reasons"
   exit 1
fi

# Update system packages
print_status "Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Docker if not installed
if ! command -v docker &> /dev/null; then
    print_status "Installing Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    sudo usermod -aG docker $USER
    rm get-docker.sh
    print_success "Docker installed successfully"
else
    print_success "Docker is already installed"
fi

# Install Docker Compose if not installed
if ! command -v docker-compose &> /dev/null; then
    print_status "Installing Docker Compose..."
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
    print_success "Docker Compose installed successfully"
else
    print_success "Docker Compose is already installed"
fi

# Create application directory
APP_DIR="/opt/backup-management"
print_status "Creating application directory at $APP_DIR..."
sudo mkdir -p $APP_DIR
sudo chown $USER:$USER $APP_DIR

# Copy application files (assuming they're in current directory)
print_status "Copying application files..."
cp -r . $APP_DIR/
cd $APP_DIR

# Set proper permissions
chmod +x deploy.sh

# Create SSL directory (for future HTTPS setup)
mkdir -p ssl

# Generate self-signed SSL certificate (for development)
print_status "Generating self-signed SSL certificate..."
sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout ssl/key.pem \
    -out ssl/cert.pem \
    -subj "/C=TH/ST=Bangkok/L=Bangkok/O=Company/CN=localhost" 2>/dev/null || true

# Set environment variables
print_status "Setting up environment variables..."
if [ ! -f .env ]; then
    cp .env.example .env
    print_warning "Please edit .env file with your configuration"
fi

# Build and start services
print_status "Building and starting Docker services..."
docker-compose down --remove-orphans 2>/dev/null || true
docker-compose build --no-cache
docker-compose up -d

# Wait for services to be ready
print_status "Waiting for services to start..."
sleep 30

# Check if services are running
if docker-compose ps | grep -q "Up"; then
    print_success "Services are running successfully!"
else
    print_error "Some services failed to start. Check logs with: docker-compose logs"
    exit 1
fi

# Display service status
print_status "Service Status:"
docker-compose ps

# Show access information
print_success "🎉 Deployment completed successfully!"
echo ""
echo "📋 Access Information:"
echo "   • Web Application: http://localhost"
echo "   • Database: localhost:5432"
echo "   • Default Login: admin / admin"
echo ""
echo "🔧 Management Commands:"
echo "   • View logs: docker-compose logs -f"
echo "   • Stop services: docker-compose down"
echo "   • Restart services: docker-compose restart"
echo "   • Update application: docker-compose pull && docker-compose up -d"
echo ""
echo "📁 Application Directory: $APP_DIR"
echo ""

# Setup firewall (optional)
read -p "Do you want to configure UFW firewall? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    print_status "Configuring UFW firewall..."
    sudo ufw --force enable
    sudo ufw allow ssh
    sudo ufw allow 80/tcp
    sudo ufw allow 443/tcp
    sudo ufw status
    print_success "Firewall configured"
fi

# Setup automatic updates (optional)
read -p "Do you want to setup automatic Docker container updates? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    print_status "Setting up automatic updates..."
    
    # Create update script
    cat > update-backup-system.sh << 'EOF'
#!/bin/bash
cd /opt/backup-management
docker-compose pull
docker-compose up -d
docker system prune -f
EOF
    
    chmod +x update-backup-system.sh
    
    # Add to crontab (weekly updates)
    (crontab -l 2>/dev/null; echo "0 2 * * 0 /opt/backup-management/update-backup-system.sh >> /var/log/backup-system-update.log 2>&1") | crontab -
    
    print_success "Automatic updates configured (weekly on Sunday 2 AM)"
fi

print_success "🚀 Server Backup Management System is now running!"
print_warning "Remember to:"
echo "   1. Change default passwords"
echo "   2. Configure SSL certificates for production"
echo "   3. Set up regular backups of the database"
echo "   4. Monitor system logs regularly"