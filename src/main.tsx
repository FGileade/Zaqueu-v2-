import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {initAppUpdater} from './hooks/useAppUpdater';
import './index.css';
import {initSso} from './sso';
import {initCloudSave} from './cloudSave';

initAppUpdater();
initSso();
initCloudSave();

createRoot(document.getElementById('root')!).render(<App />);
