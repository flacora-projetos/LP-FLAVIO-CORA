import { renderToString } from 'react-dom/server';
import App from './App.tsx';
import PrivacyPage from './components/PrivacyPage.tsx';

export const home = () => renderToString(<App />);
export const privacidade = () => renderToString(<PrivacyPage />);
