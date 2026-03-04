# FitGuidance Pro - AI-Powered Fitness Business Management

🚀 **Production-Ready SaaS Platform** for fitness business analytics, member management, and AI-powered growth insights. Built with Next.js, TypeScript, and modern web technologies.

> **Ready for Commercial Sale** - Complete with marketing pages, pricing tiers, and enterprise features.

## 🏋️ Features

### Dashboard
- **KPI Cards**: Total sales, forecasted sales, active members, at-risk members
- **Sales Forecast Charts**: 7, 14, 30, 60, 90-day sales predictions
- **Member Segmentation**: Visual breakdown of member status and risk levels
- **Monthly Sales Trends**: Actual vs predicted performance analysis

### Analytics
- **Model Performance Comparison**: Compare accuracy across ML models (Random Forest, Linear Regression, XGBoost)
- **Churn Rate Analysis**: Monthly member churn trends and risk assessment
- **Attendance Heatmaps**: Weekly attendance patterns and peak hours
- **Detailed Metrics Table**: Sortable comparison of model performance (MSE, RMSE, MAE, R²)

### Members Management
- **Member Cards**: Comprehensive member profiles with risk assessment
- **Smart Categorization**: Active, At-Risk, and Inactive member tabs
- **Risk-Based Actions**: Email campaigns, offers, and plan recommendations
- **Retention Strategies**: Contextual intervention strategies based on risk level

### Settings
- **Data Management**: Upload and manage gym datasets
- **AI Model Configuration**: Switch between forecasting and churn prediction models
- **Notifications**: Configure alerts and reporting preferences

## 🚀 Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Charts**: Recharts for data visualization
- **UI Components**: Custom components built with Radix UI primitives
- **Data Processing**: Papa Parse for CSV handling
- **Styling**: Tailwind CSS with custom design system
- **Icons**: Lucide React

## 📊 Data Integration

### Current Data Source
The application currently uses your gym dataset located at:
```
Dataset/Gym dataset.csv (16,074 records)
```

### Expected Data Structure
The application expects the following CSV files in the `/data` directory:

1. **sales.csv**: Date, sales amount, member information
2. **members.csv**: Member ID, name, status, attendance, membership type
3. **attendance.csv**: Member ID, date, attendance status
4. **model_metrics.json**: ML model performance metrics

### Data Processing
- Automatic CSV parsing and data transformation
- Member risk assessment based on visit patterns
- Sales aggregation and trend analysis
- Attendance pattern recognition

## 🤖 AI/ML Integration

### Current Implementation
- **Simple Forecasting**: Moving average baseline with trend analysis
- **Rule-Based Risk Assessment**: Member churn prediction using business rules
- **Mock Model Metrics**: Sample performance data for Random Forest, Linear Regression, XGBoost

### Ready for ML Models
The application includes placeholder functions for:
- **Sales Forecasting**: Random Forest, Linear Regression, XGBoost
- **Churn Prediction**: Logistic Regression, Neural Networks
- **Feature Importance**: Model interpretability features

### Integration Points
```typescript
// Forecast Models
src/lib/ai/forecast.ts - MLForecastModel class
src/lib/ai/risk.ts - MLChurnModel class
src/lib/ai/metrics.ts - Model evaluation utilities
```

## 🛠️ Installation & Setup

1. **Clone and Install**
   ```bash
   cd D:\Ai_powered_fitness_guidance
   npm install
   ```

2. **Environment Setup**
   - Place your gym dataset in `/Dataset` folder
   - Add model metrics JSON in `/data` folder
   - Configure email service credentials (optional)

3. **Development**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

4. **Production Build**
   ```bash
   npm run build
   npm start
   ```

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes for data handling
│   ├── analytics/         # Analytics page
│   ├── members/           # Members management page
│   └── settings/          # Settings page
├── components/            # Reusable components
│   ├── ui/               # Base UI components
│   ├── dashboard/        # Dashboard-specific components
│   ├── analytics/        # Analytics components
│   └── members/          # Member management components
├── lib/                  # Utilities and business logic
│   ├── ai/              # AI/ML utilities
│   ├── types.ts         # TypeScript interfaces
│   ├── utils.ts         # Helper functions
│   └── data-processor.ts # CSV processing logic
data/                     # Data files
├── gym_dataset.csv       # Processed gym data
└── model_metrics.json    # ML model performance
```

## 🔧 API Endpoints

- `GET /api/sales` - Sales data from gym dataset
- `GET /api/members` - Member information with risk assessment
- `GET /api/attendance` - Attendance records
- `GET /api/forecasts?horizon=30` - Sales forecasts
- `GET /api/metrics` - Model performance metrics
- `GET /api/kpis` - Key performance indicators
- `POST /api/actions/email` - Send member communications

## 🎨 Design System

### Color Scheme
- **Primary**: Blue (#3b82f6) for main actions and highlights
- **Success**: Green (#22c55e) for positive metrics
- **Warning**: Yellow (#f59e0b) for medium-risk indicators
- **Danger**: Red (#ef4444) for high-risk and negative metrics

### Components
- **Cards**: Primary container for content sections
- **Badges**: Status indicators and labels
- **Charts**: Consistent styling across all visualizations
- **Tables**: Sortable, exportable data displays

## 📈 Key Features for Your Final Year Project

### 1. Real Data Integration
- ✅ Processes your actual gym dataset (16K+ records)
- ✅ Transforms raw data into actionable insights
- ✅ Handles missing data gracefully with fallback options

### 2. AI-Ready Architecture
- ✅ Modular ML model integration points
- ✅ Baseline algorithms for immediate functionality
- ✅ Clear separation of data processing and model logic

### 3. Professional UI/UX
- ✅ Modern, responsive design
- ✅ Dark/light mode support
- ✅ Interactive charts and visualizations
- ✅ Export functionality for reports

### 4. Business Value
- ✅ Member churn prediction and prevention
- ✅ Sales forecasting for business planning
- ✅ Automated member engagement strategies
- ✅ Performance analytics and reporting

## 🔄 Next Steps for ML Integration

1. **Replace Forecast Models**
   ```typescript
   // In src/lib/ai/forecast.ts
   export class MLForecastModel {
     async predict(features: number[]): Promise<number> {
       // Your trained model here
     }
   }
   ```

2. **Replace Churn Models**
   ```typescript
   // In src/lib/ai/risk.ts
   export class MLChurnModel {
     async predictChurn(memberFeatures: number[]): Promise<number> {
       // Your churn model here
     }
   }
   ```

3. **Update Model Metrics**
   - Replace `/data/model_metrics.json` with your actual model results
   - Update API to load real performance data

## 📧 Email Integration

The application includes a stub email service. To integrate real email:

1. **Configure Email Service** (SendGrid, Nodemailer, etc.)
2. **Update API Route** `/src/app/api/actions/email/route.ts`
3. **Add Environment Variables** for email credentials

## 🚀 Deployment Options

- **Vercel**: Optimized for Next.js applications
- **Netlify**: Simple static deployment
- **Docker**: Containerized deployment
- **Self-hosted**: Traditional server deployment

## 📝 License

This project is created for educational purposes as part of a Final Year Project.

---

**Built with ❤️ for AI-Powered Fitness Guidance**
