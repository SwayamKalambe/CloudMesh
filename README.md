# CloudMesh – Unified Cloud Resource Dashboard

CloudMesh is a multi-cloud resource monitoring dashboard designed to provide a centralized view of cloud infrastructure and resource usage. It allows users to connect their AWS accounts, discover infrastructure resources, and monitor usage through interactive dashboards.

AWS currently supports live resource discovery and CloudWatch metrics, while GCP and Azure dashboards use sample data.

**GitHub:** [SwayamKalambe/CloudMesh](https://github.com/SwayamKalambe/CloudMesh)  
**Live Demo:** [CloudMesh on AWS EC2](http://65.0.105.140/)

## Features

- **User Authentication:** Secure registration and login using JWT and bcrypt.
- **AWS Account Integration:** Connect AWS accounts through cross-account IAM roles and External ID.
- **Resource Discovery:** View EC2 instances, S3 buckets, RDS instances, VPC resources, ECS clusters, Lambda functions, and EBS volumes.
- **CloudWatch Monitoring:** Monitor EC2 CPU utilization, network activity, and S3 storage metrics.
- **Multi-Cloud Dashboard:** Dedicated dashboards for AWS, GCP, and Azure.
- **Interactive Visualizations:** Responsive dashboard with charts and resource summaries.
- **Account Management:** Manage connected cloud accounts through a centralized interface.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Cloud Integration | AWS SDK for JavaScript v3 |
| Monitoring | AWS CloudWatch |
| Charts | Apache ECharts |
| Icons | Lucide React |
| Deployment | AWS EC2 |

## Architecture

CloudMesh follows a client-server architecture. The React frontend communicates with the Express backend through REST APIs. The backend handles authentication, database operations, cloud account management, and AWS resource discovery.

The AWS SDK communicates with connected AWS accounts to retrieve infrastructure information and CloudWatch metrics.

```mermaid
flowchart LR
  U[User browser] --> FE[React frontend on EC2]
  FE -->|HTTPS API requests| BE[Express backend on EC2]
  BE --> DB[(MongoDB)]
  BE -->|AWS SDK| AWS[Connected AWS account]
  AWS --> CW[CloudWatch metrics]
```

## Setup and Installation

**Prerequisites:** Node.js 22+, npm, MongoDB, and AWS credentials or an EC2 instance profile.

### 1. Clone the Repository

```bash
git clone https://github.com/SwayamKalambe/CloudMesh.git
cd CloudMesh
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Configure the following variables in `backend/.env`:

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used for JWT signing |
| `JWT_EXPIRES_IN` | JWT expiration duration |
| `AWS_REGION` | Default AWS region |
| `AWS_ACCESS_KEY_ID` | Optional AWS access key |
| `AWS_SECRET_ACCESS_KEY` | Optional AWS secret key |
| `CORS_ORIGINS` | Allowed frontend origins |

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Configure `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5001
```

Open `http://localhost:5173` in your browser.

## API Overview

The backend exposes REST APIs for authentication, cloud account management, resource discovery, and monitoring.

| Endpoint | Purpose |
|---|---|
| `/auth/register`, `/auth/login` | User authentication |
| `/cloud-accounts` | Connected account management |
| `/aws/source-identity`, `/aws/verify` | AWS identity and connection verification |
| `/ec2/instances`, `/s3/buckets` | EC2 and S3 resource discovery |
| `/rds/instances`, `/vpc/resources` | RDS and VPC resource discovery |
| `/ecs/resources`, `/lambda/functions` | ECS and Lambda resource discovery |
| `/ebs/volumes` | EBS volume discovery |
| `/cloudwatch/ec2/instances/:instanceId/metrics` | EC2 monitoring metrics |
| `/cloudwatch/s3/buckets/:bucketName/metrics` | S3 monitoring metrics |

Protected endpoints require JWT authentication through the `Authorization: Bearer <token>` header.

## AI-Assisted Development

AI development assistants were used during the development of CloudMesh to support code implementation, understand existing modules, review architecture, and troubleshoot issues.

**Tools Used:**
- [Code0 – VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)
- [OpenAI Codex](https://openai.com/codex/)

| Development Activity | AI Assistance |
|---|---|
| Architecture Analysis | Used AI assistants to understand frontend/backend interactions and review the application structure. |
| Authentication | Assisted with JWT authentication workflows, middleware, and token handling. |
| AWS Integration | Helped understand AWS SDK usage, cross-account IAM role assumption, and resource discovery. |
| CloudWatch Monitoring | Assisted in implementing and reviewing metric retrieval and dashboard integration. |
| Debugging and Code Review | Used AI assistance to investigate errors, review implementation approaches, and improve code quality. |

**Developer Feedback:**

Code0 provided a good development experience, particularly in code analysis, reasoning, and evaluating implementation approaches. Compared with Codex, Code0 generally took longer to respond, while Codex provided faster and more concise responses. Codex was also used as a coding assistant during implementation. Code0's application testing reliability could be improved, as testing through the tool was not consistently successful.

## Limitations

- GCP and Azure currently display sample data; live integrations are not implemented.
- Cost monitoring, resource optimization, and recommendations are outside the current scope.

## Author

**Swayam Kalambe** · [GitHub](https://github.com/SwayamKalambe)

---

**CloudMesh – A unified interface for monitoring multi-cloud infrastructure.**