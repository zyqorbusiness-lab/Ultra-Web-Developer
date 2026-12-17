// ============================================================================
// Glossy Subsurface-Scattering (SSS) Jelly / Liquid Glass Fragment Shader
// Compatible with Three.js ShaderMaterial or raw WebGL2
// ============================================================================

precision highp float;

varying vec3 vNormal;
varying vec3 vViewPosition;
varying vec2 vUv;

uniform vec3 uBaseColor;       // Active world primary glossy hue
uniform vec3 uSubsurfaceColor; // Warmer/brighter internal bounce hue
uniform vec3 uLightDir;        // Normalized top-left key light, e.g. normalize(vec3(-0.5, 0.8, 0.9))
uniform float uTime;
uniform float uSquish;         // 0.0 idle -> 1.0 pressed

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewPosition);
  vec3 L = normalize(uLightDir);
  vec3 H = normalize(L + V);

  // 1. Soft wrapped diffuse for creamy translucent gel shading
  float NdotL = dot(N, L);
  float wrapDiffuse = clamp((NdotL + 0.55) / 1.55, 0.0, 1.0);

  // 2. Fresnel optical rim glow (liquid glass edge refraction)
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

  // 3. Fake subsurface scattering (light passing through edges & underside)
  float backLight = pow(clamp(dot(V, -L + N * 0.45), 0.0, 1.0), 3.0);
  vec3 sss = uSubsurfaceColor * (backLight * 0.55 + fresnel * 0.35);

  // 4. Dual specular highlights (crisp glossy coat + softer candy sheen)
  float specSharp = pow(max(dot(N, H), 0.0), 110.0) * 1.15;
  float specSoft  = pow(max(dot(N, H), 0.0), 22.0) * 0.28;

  // 5. Combine layers
  vec3 color = mix(uBaseColor * 0.62, uBaseColor * 1.12, wrapDiffuse);
  color += sss;
  color += vec3(1.0) * (specSharp + specSoft);
  color += vec3(1.0) * fresnel * 0.24;

  // Slight translucent alpha feel at the center, denser at curved rim
  float alpha = clamp(0.86 + fresnel * 0.14, 0.86, 1.0);

  gl_FragColor = vec4(color, alpha);
}
