import { createBrowserRouter, Navigate } from 'react-router-dom';
import App from '../App';
import HomePage from '../pages/HomePage';
import VerifyCertificatePage from '../pages/VerifyCertificatePage';
import AdminPage from '../pages/AdminPage';

const router = createBrowserRouter([
    {
        path: '/',
        element: <App />,
        children: [
            { index: true, element: <HomePage /> },
            { path: 'verify/:qrToken', element: <VerifyCertificatePage /> },
        ],
    },
    {
        path: '/admin',
        element: <AdminPage />,
    },
    {
        path: '*',
        element: <Navigate to="/" replace />,
    },
]);

export default router;
