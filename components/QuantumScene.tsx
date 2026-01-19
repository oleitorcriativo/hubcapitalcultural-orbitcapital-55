
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, Torus, Cylinder, Stars, Environment, Box } from '@react-three/drei';
import * as THREE from 'three';

const QuantumParticle = ({ position, color, scale = 1, emissiveIntensity = 0.5 }: { position: [number, number, number]; color: string; scale?: number; emissiveIntensity?: number }) => {
  const ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (ref.current) {
      const t = state.clock.getElapsedTime();
      ref.current.position.y = position[1] + Math.sin(t * 1.5 + position[0]) * 0.15;
      ref.current.rotation.x = t * 0.4;
      ref.current.rotation.z = t * 0.2;
    }
  });

  return (
    <Sphere ref={ref} args={[1, 64, 64]} position={position} scale={scale}>
      <MeshDistortMaterial
        color={color}
        emissive={color}
        emissiveIntensity={emissiveIntensity}
        clearcoat={1}
        clearcoatRoughness={0}
        metalness={0.9}
        roughness={0.1}
        distort={0.3}
        speed={1.5}
      />
    </Sphere>
  );
};

const MacroscopicWave = () => {
  const ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (ref.current) {
       const t = state.clock.getElapsedTime();
       ref.current.rotation.x = Math.sin(t * 0.15) * 0.15;
       ref.current.rotation.y = t * 0.08;
    }
  });

  return (
    <Torus ref={ref} args={[3.5, 0.02, 16, 120]} rotation={[Math.PI / 2, 0, 0]}>
      <meshStandardMaterial color="#B39359" emissive="#B39359" emissiveIntensity={1} transparent opacity={0.3} />
    </Torus>
  );
}

export const HeroScene: React.FC = () => {
  return (
    <div className="absolute inset-0 z-0 opacity-80 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 8], fov: 40 }}>
        <color attach="background" args={['#0D0D0D']} />
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#B39359" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#160F1A" />
        
        <Float speed={1.2} rotationIntensity={0.1} floatIntensity={0.3}>
          <QuantumParticle position={[0, 0, 0]} color="#B39359" scale={1.4} emissiveIntensity={0.8} />
          <MacroscopicWave />
          {/* Subtle orbiting green particle */}
          <Float speed={3} rotationIntensity={2} floatIntensity={1}>
             <QuantumParticle position={[2.5, 1, -1]} color="#0F1A14" scale={0.2} emissiveIntensity={1} />
          </Float>
        </Float>
        
        <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.6}>
           <QuantumParticle position={[-4, 2, -3]} color="#160F1A" scale={0.4} emissiveIntensity={0.3} />
           <QuantumParticle position={[4, -2, -4]} color="#B39359" scale={0.5} emissiveIntensity={0.4} />
        </Float>

        <Environment preset="night" />
        <Stars radius={150} depth={50} count={1500} factor={6} saturation={0} fade speed={0.5} />
      </Canvas>
    </div>
  );
};

export const QuantumComputerScene: React.FC = () => {
  return (
    <div className="w-full h-full absolute inset-0">
      <Canvas camera={{ position: [0, 0, 5], fov: 40 }}>
        <color attach="background" args={['#0D0D0D']} />
        <ambientLight intensity={0.4} />
        <spotLight position={[5, 10, 5]} angle={0.2} penumbra={1} intensity={3} color="#B39359" />
        <pointLight position={[-5, -5, -5]} intensity={0.5} color="#160F1A" />
        <Environment preset="city" />
        
        <Float rotationIntensity={0.3} floatIntensity={0.15} speed={0.8}>
          <group rotation={[0.2, 0, 0]} position={[0, 0.4, 0]}>
            {/* Top Plate */}
            <Cylinder args={[1.4, 1.4, 0.05, 64]} position={[0, 1.2, 0]}>
              <meshStandardMaterial color="#B39359" metalness={1} roughness={0.05} emissive="#B39359" emissiveIntensity={0.1} />
            </Cylinder>
            
            {/* Middle Stage */}
            <Cylinder args={[1.1, 1.1, 0.05, 64]} position={[0, 0.3, 0]}>
              <meshStandardMaterial color="#B39359" metalness={1} roughness={0.05} />
            </Cylinder>
            
            {/* Bottom Stage */}
            <Cylinder args={[0.7, 0.7, 0.05, 64]} position={[0, -0.6, 0]}>
              <meshStandardMaterial color="#B39359" metalness={1} roughness={0.05} />
            </Cylinder>

            {/* Support Rods */}
            {[0.7, -0.7].map((x, i) => (
              <Cylinder key={`rod-${i}`} args={[0.02, 0.02, 0.9, 16]} position={[x, 0.75, 0]}>
                 <meshStandardMaterial color="#D6D3C9" metalness={0.9} roughness={0.1} />
              </Cylinder>
            ))}
            
            {/* Wiring coils */}
            <Torus args={[0.8, 0.008, 16, 80]} position={[0, -0.1, 0]} rotation={[Math.PI/2, 0, 0]}>
               <meshStandardMaterial color="#D6D3C9" metalness={1} roughness={0.1} transparent opacity={0.4} />
            </Torus>
            
            {/* Processor at base */}
            <group position={[0, -0.8, 0]}>
                <Box args={[0.4, 0.02, 0.4]}>
                    <meshStandardMaterial color="#050505" metalness={1} roughness={0} />
                </Box>
                <pointLight intensity={0.5} color="#B39359" position={[0, 0.1, 0]} />
                <Sphere args={[0.05, 16, 16]} position={[0, 0.05, 0]}>
                    <meshStandardMaterial color="#B39359" emissive="#B39359" emissiveIntensity={2} />
                </Sphere>
            </group>
          </group>
        </Float>
      </Canvas>
    </div>
  );
}
