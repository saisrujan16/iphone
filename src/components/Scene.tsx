'use client';
import { Canvas } from '@react-three/fiber';
import { Environment, Preload, ContactShadows } from '@react-three/drei';
import PhoneModel from './PhoneModel';
import { Suspense } from 'react';
import * as THREE from 'three';

export default function Scene({ color = "#ffffff", glass = "#000000" }: { color?: string, glass?: string }) {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 35 }}
        gl={{ 
          antialias: true, 
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2
        }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} />
        <directionalLight position={[-5, 5, -5]} intensity={1.5} />
        
        <Environment preset="studio" />
        
        <Suspense fallback={null}>
          <PhoneModel color={color} glassColor={glass} />
          <ContactShadows 
            position={[0, -2, 0]} 
            opacity={0.6} 
            scale={12} 
            blur={2.4} 
            far={4.5} 
          />
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
}
