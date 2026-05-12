'use client';
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';

export default function PhoneModel({ color = "#ffffff", glassColor = "#000000" }: { color?: string, glassColor?: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const { size } = useThree();
  const isMobile = size.width < 768;

  // Gentle idle animation to make them look alive and premium
  useFrame((state) => {
    if (groupRef.current && typeof window !== 'undefined') {
      const t = state.clock.elapsedTime;
      groupRef.current.position.y = (isMobile ? -0.2 : 0) + Math.sin(t) * 0.05;
      groupRef.current.rotation.y = Math.sin(t * 0.5) * 0.1;
    }
  });

  return (
    <group ref={groupRef} scale={isMobile ? 0.9 : 1.2}>
      <mesh castShadow receiveShadow>
        <RoundedBox args={[1.8, 3.8, 0.15]} radius={0.15} smoothness={4}>
          <meshPhysicalMaterial 
            color={color} 
            metalness={0.8} 
            roughness={0.1} 
            reflectivity={1} 
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </RoundedBox>
      </mesh>

      <mesh position={[0, 0, 0.08]} castShadow>
        <RoundedBox args={[1.7, 3.7, 0.01]} radius={0.14} smoothness={4}>
           <meshPhysicalMaterial 
            color={glassColor} 
            metalness={0.1} 
            roughness={0.05} 
            reflectivity={1} 
          />
        </RoundedBox>
      </mesh>

      <group position={[-0.4, 1.25, -0.09]}>
        <RoundedBox args={[0.8, 0.8, 0.06]} radius={0.1} smoothness={4}>
          <meshPhysicalMaterial color={color} metalness={0.7} roughness={0.15} />
        </RoundedBox>
        
        <mesh position={[-0.15, 0.15, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.05, 32]} />
          <meshPhysicalMaterial color="#111111" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0.15, 0.15, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.05, 32]} />
          <meshPhysicalMaterial color="#111111" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[-0.15, -0.15, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.05, 32]} />
          <meshPhysicalMaterial color="#111111" metalness={0.9} roughness={0.1} />
        </mesh>

        <mesh position={[-0.15, 0.15, -0.075]}>
          <sphereGeometry args={[0.12, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <MeshTransmissionMaterial 
            backside 
            samples={4} 
            thickness={0.5} 
            chromaticAberration={0.02} 
            anisotropy={0.1} 
            distortion={0.1} 
            color="#ffffff"
          />
        </mesh>
      </group>

      <pointLight position={[0, 0, 0.5]} intensity={0.5} color="#ffffff" distance={2} />
    </group>
  );
}
