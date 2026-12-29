import { AuthProvider } from './shared/hooks/useAuth';
import { I18nProvider } from './shared/hooks/useI18n';
import { AppRoutes } from './routes/AppRoutes';

export function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </I18nProvider>
  );
}

export default App;
