import express from 'express';
import cors from 'cors';
import { validate, registerRules, applicationRules, reviewRules } from './middleware/validation.js';
import { register, login, createReview } from './controllers/users.js';
import { getPaymentMethods, getStatuses } from './controllers/options.js';
import { getMyApplications, getAllApplications, createApplication, updateStatus } from './controllers/applications.js';

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());


app.post('/api/register', registerRules(), validate, register);
app.post('/api/login', login);
app.post('/api/applications', applicationRules(), validate, createApplication);
app.post('/api/reviews', reviewRules(), validate, createReview);

app.patch('/api/admin/applications/:appId/status', updateStatus);

app.get('/api/payment-methods', getPaymentMethods);
app.get('/api/application-statuses', getStatuses);
app.get('/api/applications/my', getMyApplications);
app.get('/api/admin/applications', getAllApplications);


app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Маршрут не найден'
  });
});


app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Внутренняя ошибка сервера'
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
});
