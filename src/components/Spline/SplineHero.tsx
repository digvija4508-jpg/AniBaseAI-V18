import React, { Suspense, lazy, useState } from 'react';
import { Loader2 } from 'lucide-react';
import SplineErrorBoundary from './SplineErrorBoundary';

const Spline = lazy(() => import('@splinetool/react-spline'));

const SplineHero: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div style={{ 
      width: '100%', 
      height: '100%', 
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '500px'
    }}>
      {!isLoaded && (
        <div style={{ 
          position: 'absolute', 
          inset: 0, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '32px',
          zIndex: 1
        }}>
          <Loader2 size={40} className="animate-spin" style={{ color: 'var(--primary-color)' }} />
        </div>
      )}
      
      <Suspense fallback={null}>
        <div style={{ 
          width: '100%', 
          height: '100%', 
          opacity: isLoaded ? 1 : 0, 
          transition: 'opacity 1s ease-in-out' 
        }}>
          <SplineErrorBoundary>
            <Spline 
              scene="https://prod.spline.design/MV1qA6qDS2hvIoxh/scene.splinecode" 
              onLoad={() => setIsLoaded(true)}
            />
          </SplineErrorBoundary>
        </div>
      </Suspense>
    </div>
  );
};

export default SplineHero;
