import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AGE_KEY = '@cava_nocturna_age_ok_v1';

interface AgeGateContextValue {
  verified: boolean;
  checking: boolean;
  confirmAdult: () => Promise<void>;
}

const AgeGateContext = createContext<AgeGateContextValue | null>(null);

export function AgeGateProvider({ children }: { children: ReactNode }) {
  const [verified, setVerified] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(AGE_KEY)
      .then((raw) => {
        if (raw === 'true') setVerified(true);
      })
      .catch(() => undefined)
      .finally(() => setChecking(false));
  }, []);

  const confirmAdult = async () => {
    setVerified(true);
    try {
      await AsyncStorage.setItem(AGE_KEY, 'true');
    } catch {
      // si falla el guardado, la verificación vale para esta sesión
    }
  };

  return (
    <AgeGateContext.Provider value={{ verified, checking, confirmAdult }}>
      {children}
    </AgeGateContext.Provider>
  );
}

export function useAgeGate(): AgeGateContextValue {
  const ctx = useContext(AgeGateContext);
  if (!ctx) throw new Error('useAgeGate debe usarse dentro de AgeGateProvider');
  return ctx;
}
