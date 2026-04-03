import React, { Suspense, lazy, useState } from 'react';
import SplineErrorBoundary from './SplineErrorBoundary';

const Spline = lazy(() => import('@splinetool/react-spline'));

interface BackgroundSplineProps {
  scene?: string;
  opacity?: number;
}

const BackgroundSpline: React.FC<BackgroundSplineProps> = ({ 
  opacity = 1
}) => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div style={{ 
      position: 'fixed', 
      top: '-5%', 
      left: '50%', 
      transform: 'translateX(-50%)', 
      width: '100vw', 
      height: '110vh', 
      zIndex: -1, 
      pointerEvents: 'none',
      opacity: opacity,
      display: 'flex',
      justifyContent: 'center',
      overflow: 'hidden'
    }}>
      <Suspense fallback={null}>
        <div style={{ 
          width: '100%', 
          height: '100%', 
          opacity: isLoaded ? 1 : 0, 
          transition: 'opacity 1.5s ease-in-out' 
        }}>
          <SplineErrorBoundary>
            <Spline 
              scene="https://prod.spline.design/AwQukn6aTXgmv0a8/scene.splinecode" 
              onLoad={() => setIsLoaded(true)}
            />
          </SplineErrorBoundary>
        </div>
      </Suspense>
    </div>
  );
};

export default BackgroundSpline;
