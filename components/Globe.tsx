import React, { useMemo } from 'react';

interface GlobeProps {
  year: number;
}

export const Globe: React.FC<GlobeProps> = ({ year }) => {
  // Determine globe appearance based on year
  const globeEffects = useMemo(() => {
    const baseline = 1990;
    const maxYear = 2080;
    const progress = Math.max(0, (year - baseline) / (maxYear - baseline));
    
    // Future pollution/drying effects
    const saturation = 1 + (progress * 0.4); 
    const brightness = 1.1 + (progress * 0.1); 
    const hueShift = progress * -15; // Shift to warmer/dried colors

    return {
      filter: `saturate(${saturation}) brightness(${brightness}) hue-rotate(${hueShift}deg)`,
    };
  }, [year]);

  return (
    <div className="relative w-[300px] md:w-[500px] lg:w-[700px] aspect-square flex items-center justify-center select-none pointer-events-none perspective-1000">
      
      {/* Outer Atmosphere Glow */}
      <div 
        className="absolute inset-0 rounded-full z-0 opacity-60"
        style={{
          boxShadow: `0 0 100px rgba(60, 140, 255, 0.3), inset 0 0 40px rgba(0, 50, 150, 0.4)`
        }}
      />
      
      {/* The Globe Sphere Container */}
      <div className="w-full h-full rounded-full overflow-hidden relative z-10 shadow-[0_0_50px_rgba(0,0,0,0.8)] isolate transform-gpu bg-black">
         
         {/* Layer 1: Night Lights (Base) - Always visible, but revealed by shadow mask of day layer */}
         <div 
           className="absolute inset-0 w-full h-full bg-cover animate-earth-rotate will-change-transform"
           style={{
             backgroundImage: 'url("https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/The_earth_at_night.jpg/2560px-The_earth_at_night.jpg")',
             backgroundSize: '200% 100%', 
             filter: 'brightness(1.5) contrast(1.2)'
           }}
         />

         {/* Layer 2: Day Texture - Masked to fade out on the night side */}
         <div 
           className="absolute inset-0 w-full h-full bg-cover animate-earth-rotate will-change-transform"
           style={{
             backgroundImage: 'url("https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Blue_Marble_20140224_2160x1080.jpg/2160px-Blue_Marble_20140224_2160x1080.jpg")',
             backgroundSize: '200% 100%',
             // Complex mask to simulate terminator line (light from top-left)
             maskImage: 'radial-gradient(circle at 30% 30%, black 30%, transparent 85%)',
             WebkitMaskImage: 'radial-gradient(circle at 30% 30%, black 30%, transparent 85%)',
             ...globeEffects
           }}
         />

         {/* Layer 3: Clouds Lower - Moving slower */}
         <div 
            className="absolute inset-0 w-full h-full bg-cover animate-clouds-rotate-1 opacity-60 mix-blend-screen will-change-transform"
            style={{
                backgroundImage: 'url("https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Cloud_map.jpg/2560px-Cloud_map.jpg")',
                backgroundSize: '200% 100%',
                maskImage: 'radial-gradient(circle at 30% 30%, black 20%, transparent 95%)',
                WebkitMaskImage: 'radial-gradient(circle at 30% 30%, black 20%, transparent 95%)',
            }}
         />

         {/* Layer 4: Clouds Upper - Moving faster for parallax */}
         <div 
            className="absolute inset-0 w-full h-full bg-cover animate-clouds-rotate-2 opacity-40 mix-blend-screen will-change-transform"
            style={{
                backgroundImage: 'url("https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Cloud_map.jpg/2560px-Cloud_map.jpg")',
                backgroundSize: '200% 100%',
                filter: 'brightness(1.2) contrast(1.1)',
                maskImage: 'radial-gradient(circle at 30% 30%, black 40%, transparent 90%)',
                WebkitMaskImage: 'radial-gradient(circle at 30% 30%, black 40%, transparent 90%)',
            }}
         />

         {/* Layer 5: Inner Shadow / Terminator Softening */}
         <div 
            className="absolute inset-0 w-full h-full z-20 pointer-events-none"
            style={{
                background: 'radial-gradient(circle at 35% 35%, transparent 0%, transparent 40%, rgba(0,0,0,0.8) 70%, rgba(0,0,0,1) 95%)',
                boxShadow: 'inset -20px -20px 50px rgba(0,0,0,0.9)'
            }}
         />
         
         {/* Specular highlight on ocean */}
         <div 
            className="absolute top-[25%] left-[25%] w-24 h-24 bg-white rounded-full blur-[40px] opacity-30 mix-blend-overlay z-20"
         />
      </div>

      {/* Sun Effect - Top Left */}
      <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] z-30 pointer-events-none">
         <div className="w-full h-full rounded-full bg-white blur-[80px] opacity-20 mix-blend-screen animate-pulse-slow" />
      </div>
    </div>
  );
};