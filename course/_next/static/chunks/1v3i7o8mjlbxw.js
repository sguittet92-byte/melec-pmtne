(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,248597,18358,801705,878519,457040,a=>{let b;var c,d,e,f,g,h,i,j,k,l,m,n=a.i(701085),o=a.i(190072),p=a.i(503e3),q=a.i(705728),r=a.i(406663);let s=`// Reference: https://github.com/mrdoob/three.js/blob/r171/examples/jsm/csm/CSMShader.js

#ifndef SHADOW_CASCADE_COUNT
#error "SHADOW_CASCADE_COUNT macro must be defined."
#endif // SHADOW_CASCADE_COUNT

int getCascadeIndex(
  const mat4 viewMatrix,
  const vec3 worldPosition,
  const vec2 intervals[SHADOW_CASCADE_COUNT],
  const float near,
  const float far
) {
  vec4 viewPosition = viewMatrix * vec4(worldPosition, 1.0);
  float depth = viewZToOrthographicDepth(viewPosition.z, near, far);
  vec2 interval;
  #pragma unroll_loop_start
  for (int i = 0; i < 4; ++i) {
    #if UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT
    interval = intervals[i];
    if (depth >= interval.x && depth < interval.y) {
      return UNROLLED_LOOP_INDEX;
    }
    #endif // UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT
  }
  #pragma unroll_loop_end
  return SHADOW_CASCADE_COUNT - 1;
}

int getFadedCascadeIndex(
  const mat4 viewMatrix,
  const vec3 worldPosition,
  const vec2 intervals[SHADOW_CASCADE_COUNT],
  const float near,
  const float far,
  const float jitter
) {
  vec4 viewPosition = viewMatrix * vec4(worldPosition, 1.0);
  float depth = viewZToOrthographicDepth(viewPosition.z, near, far);

  vec2 interval;
  float intervalCenter;
  float closestEdge;
  float margin;
  int nextIndex = -1;
  int prevIndex = -1;
  float alpha;

  #pragma unroll_loop_start
  for (int i = 0; i < 4; ++i) {
    #if UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT
    interval = intervals[i];
    intervalCenter = (interval.x + interval.y) * 0.5;
    closestEdge = depth < intervalCenter ? interval.x : interval.y;
    margin = closestEdge * closestEdge * 0.5;
    interval += margin * vec2(-0.5, 0.5);

    #if UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT - 1
    if (depth >= interval.x && depth < interval.y) {
      prevIndex = nextIndex;
      nextIndex = UNROLLED_LOOP_INDEX;
      alpha = saturate(min(depth - interval.x, interval.y - depth) / margin);
    }
    #else // UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT - 1
    // Don't fade out the last cascade.
    if (depth >= interval.x) {
      prevIndex = nextIndex;
      nextIndex = UNROLLED_LOOP_INDEX;
      alpha = saturate((depth - interval.x) / margin);
    }
    #endif // UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT - 1
    #endif // UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT
  }
  #pragma unroll_loop_end

  return jitter <= alpha
    ? nextIndex
    : prevIndex;
}
`,t=`// cSpell:words logdepthbuf

#ifdef DEPTH_PACKING
float readDepthValue(const sampler2D depthBuffer, const vec2 uv) {
  #if DEPTH_PACKING == 3201
  return unpackRGBAToDepth(texture(depthBuffer, uv));
  #else // DEPTH_PACKING == 3201
  return texture(depthBuffer, uv).r;
  #endif // DEPTH_PACKING == 3201
}
#endif // DEPTH_PACKING

float reverseLogDepth(const float depth, const float near, const float far) {
  #if defined(USE_LOGDEPTHBUF) || defined(USE_LOGARITHMIC_DEPTH_BUFFER)
  float d = pow(2.0, depth * log2(far + 1.0)) - 1.0;
  float a = far / (far - near);
  float b = far * near / (near - far);
  return a + b / d;
  #else // defined(USE_LOGARITHMIC_DEPTH_BUFFER) || defined(USE_LOGARITHMIC_DEPTH_BUFFER)
  return depth;
  #endif // defined(USE_LOGARITHMIC_DEPTH_BUFFER) || defined(USE_LOGARITHMIC_DEPTH_BUFFER)
}

float linearizeDepth(const float depth, const float near, const float far) {
  float ndc = depth * 2.0 - 1.0;
  return 2.0 * near * far / (far + near - ndc * (far - near));
}
`,u=`float checker(const vec2 uv, const vec2 repeats) {
  vec2 c = floor(repeats * uv);
  float result = mod(c.x + c.y, 2.0);
  return sign(result);
}

float checker(const vec2 uv, const float repeats) {
  return checker(uv, vec2(repeats));
}
`,v=`// Reference: https://advances.realtimerendering.com/s2014/index.html#_NEXT_GENERATION_POST

float interleavedGradientNoise(const vec2 coord) {
  const vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(coord, magic.xy)));
}
`,w=`#if !defined(saturate)
#define saturate(a) clamp(a, 0.0, 1.0)
#endif // !defined(saturate)

float remap(const float x, const float min1, const float max1, const float min2, const float max2) {
  return min2 + (x - min1) / (max1 - min1) * (max2 - min2);
}

vec2 remap(const vec2 x, const vec2 min1, const vec2 max1, const vec2 min2, const vec2 max2) {
  return min2 + (x - min1) / (max1 - min1) * (max2 - min2);
}

vec3 remap(const vec3 x, const vec3 min1, const vec3 max1, const vec3 min2, const vec3 max2) {
  return min2 + (x - min1) / (max1 - min1) * (max2 - min2);
}

vec4 remap(const vec4 x, const vec4 min1, const vec4 max1, const vec4 min2, const vec4 max2) {
  return min2 + (x - min1) / (max1 - min1) * (max2 - min2);
}

float remapClamped(
  const float x,
  const float min1,
  const float max1,
  const float min2,
  const float max2
) {
  return clamp(min2 + (x - min1) / (max1 - min1) * (max2 - min2), min2, max2);
}

vec2 remapClamped(
  const vec2 x,
  const vec2 min1,
  const vec2 max1,
  const vec2 min2,
  const vec2 max2
) {
  return clamp(min2 + (x - min1) / (max1 - min1) * (max2 - min2), min2, max2);
}

vec3 remapClamped(
  const vec3 x,
  const vec3 min1,
  const vec3 max1,
  const vec3 min2,
  const vec3 max2
) {
  return clamp(min2 + (x - min1) / (max1 - min1) * (max2 - min2), min2, max2);
}

vec4 remapClamped(
  const vec4 x,
  const vec4 min1,
  const vec4 max1,
  const vec4 min2,
  const vec4 max2
) {
  return clamp(min2 + (x - min1) / (max1 - min1) * (max2 - min2), min2, max2);
}

// Implicitly remap to 0 and 1
float remap(const float x, const float min1, const float max1) {
  return (x - min1) / (max1 - min1);
}

vec2 remap(const vec2 x, const vec2 min1, const vec2 max1) {
  return (x - min1) / (max1 - min1);
}

vec3 remap(const vec3 x, const vec3 min1, const vec3 max1) {
  return (x - min1) / (max1 - min1);
}

vec4 remap(const vec4 x, const vec4 min1, const vec4 max1) {
  return (x - min1) / (max1 - min1);
}

float remapClamped(const float x, const float min1, const float max1) {
  return saturate((x - min1) / (max1 - min1));
}

vec2 remapClamped(const vec2 x, const vec2 min1, const vec2 max1) {
  return saturate((x - min1) / (max1 - min1));
}

vec3 remapClamped(const vec3 x, const vec3 min1, const vec3 max1) {
  return saturate((x - min1) / (max1 - min1));
}

vec4 remapClamped(const vec4 x, const vec4 min1, const vec4 max1) {
  return saturate((x - min1) / (max1 - min1));
}
`,x=`// Reference: https://jcgt.org/published/0003/02/01/paper.pdf

vec2 signNotZero(vec2 v) {
  return vec2(v.x >= 0.0 ? 1.0 : -1.0, v.y >= 0.0 ? 1.0 : -1.0);
}

vec2 packNormalToVec2(vec3 v) {
  vec2 p = v.xy * (1.0 / (abs(v.x) + abs(v.y) + abs(v.z)));
  return v.z <= 0.0
    ? (1.0 - abs(p.yx)) * signNotZero(p)
    : p;
}

vec3 unpackVec2ToNormal(vec2 e) {
  vec3 v = vec3(e.xy, 1.0 - abs(e.x) - abs(e.y));
  if (v.z < 0.0) {
    v.xy = (1.0 - abs(v.yx)) * signNotZero(v.xy);
  }
  return normalize(v);
}
`,y=`float raySphereFirstIntersection(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const float radius
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  float c = dot(a, a) - radius * radius;
  float discriminant = b * b - 4.0 * c;
  return discriminant < 0.0
    ? -1.0
    : (-b - sqrt(discriminant)) * 0.5;
}

float raySphereFirstIntersection(const vec3 origin, const vec3 direction, const float radius) {
  return raySphereFirstIntersection(origin, direction, vec3(0.0), radius);
}

vec4 raySphereFirstIntersection(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const vec4 radius
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  vec4 c = dot(a, a) - radius * radius;
  vec4 discriminant = b * b - 4.0 * c;
  vec4 mask = step(discriminant, vec4(0.0));
  return mix((-b - sqrt(max(vec4(0.0), discriminant))) * 0.5, vec4(-1.0), mask);
}

vec4 raySphereFirstIntersection(const vec3 origin, const vec3 direction, const vec4 radius) {
  return raySphereFirstIntersection(origin, direction, vec3(0.0), radius);
}

float raySphereSecondIntersection(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const float radius
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  float c = dot(a, a) - radius * radius;
  float discriminant = b * b - 4.0 * c;
  return discriminant < 0.0
    ? -1.0
    : (-b + sqrt(discriminant)) * 0.5;
}

float raySphereSecondIntersection(const vec3 origin, const vec3 direction, const float radius) {
  return raySphereSecondIntersection(origin, direction, vec3(0.0), radius);
}

vec4 raySphereSecondIntersection(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const vec4 radius
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  vec4 c = dot(a, a) - radius * radius;
  vec4 discriminant = b * b - 4.0 * c;
  vec4 mask = step(discriminant, vec4(0.0));
  return mix((-b + sqrt(max(vec4(0.0), discriminant))) * 0.5, vec4(-1.0), mask);
}

vec4 raySphereSecondIntersection(const vec3 origin, const vec3 direction, const vec4 radius) {
  return raySphereSecondIntersection(origin, direction, vec3(0.0), radius);
}

void raySphereIntersections(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const float radius,
  out float intersection1,
  out float intersection2
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  float c = dot(a, a) - radius * radius;
  float discriminant = b * b - 4.0 * c;
  if (discriminant < 0.0) {
    intersection1 = -1.0;
    intersection2 = -1.0;
    return;
  } else {
    float Q = sqrt(discriminant);
    intersection1 = (-b - Q) * 0.5;
    intersection2 = (-b + Q) * 0.5;
  }
}

void raySphereIntersections(
  const vec3 origin,
  const vec3 direction,
  const float radius,
  out float intersection1,
  out float intersection2
) {
  raySphereIntersections(origin, direction, vec3(0.0), radius, intersection1, intersection2);
}

void raySphereIntersections(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const vec4 radius,
  out vec4 intersection1,
  out vec4 intersection2
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  vec4 c = dot(a, a) - radius * radius;
  vec4 discriminant = b * b - 4.0 * c;
  vec4 mask = step(discriminant, vec4(0.0));
  vec4 Q = sqrt(max(vec4(0.0), discriminant));
  intersection1 = mix((-b - Q) * 0.5, vec4(-1.0), mask);
  intersection2 = mix((-b + Q) * 0.5, vec4(-1.0), mask);
}

void raySphereIntersections(
  const vec3 origin,
  const vec3 direction,
  const vec4 radius,
  out vec4 intersection1,
  out vec4 intersection2
) {
  raySphereIntersections(origin, direction, vec3(0.0), radius, intersection1, intersection2);
}
`,z=`vec3 screenToView(
  const vec2 uv,
  const float depth,
  const float viewZ,
  const mat4 projectionMatrix,
  const mat4 inverseProjectionMatrix
) {
  vec4 clip = vec4(vec3(uv, depth) * 2.0 - 1.0, 1.0);
  float clipW = projectionMatrix[2][3] * viewZ + projectionMatrix[3][3];
  clip *= clipW;
  return (inverseProjectionMatrix * clip).xyz;
}
`,A=`// A fifth-order polynomial approximation of Turbo color map.
// See: https://observablehq.com/@mbostock/turbo
// prettier-ignore
vec3 turbo(const float x) {
  float r = 0.1357 + x * (4.5974 - x * (42.3277 - x * (130.5887 - x * (150.5666 - x * 58.1375))));
  float g = 0.0914 + x * (2.1856 + x * (4.8052 - x * (14.0195 - x * (4.2109 + x * 2.7747))));
  float b = 0.1067 + x * (12.5925 - x * (60.1097 - x * (109.0745 - x * (88.5066 - x * 26.8183))));
  return vec3(r, g, b);
}
`,B=`// Reference: https://www.gamedev.net/tutorials/programming/graphics/contact-hardening-soft-shadows-made-fast-r4906/

vec2 vogelDisk(const int index, const int sampleCount, const float phi) {
  const float goldenAngle = 2.39996322972865332;
  float r = sqrt(float(index) + 0.5) / sqrt(float(sampleCount));
  float theta = float(index) * goldenAngle + phi;
  return r * vec2(cos(theta), sin(theta));
}
`;a.s(["B",0,u,"H",0,A,"L",0,w,"O",0,z,"Y",0,v,"_",0,y,"a",0,x,"j",0,s,"m",0,B,"q",0,t],18358);let C=new o.cE;function D(a,b,c,d){let e=c.projectOnSurface(a,C);return null!=e?c.getOsculatingSphereCenter(e,b,d).negate():d.setScalar(0)}let E="u">typeof window&&null!=window.requestIdleCallback?window.requestIdleCallback:function(a,b={}){let c=b.timeout??1,d=performance.now();return setTimeout(()=>{a({get didTimeout(){return null==b.timeout&&performance.now()-d-1>c},timeRemaining:()=>Math.max(0,1+(performance.now()-d))})},1)},F=`// Based on: https://github.com/ebruneton/precomputed_atmospheric_scattering/blob/master/atmosphere/functions.glsl

/**
 * Copyright (c) 2017 Eric Bruneton
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 *
 * Precomputed Atmospheric Scattering
 * Copyright (c) 2008 INRIA
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 */

Number ClampCosine(const Number mu) {
  return clamp(mu, Number(-1.0), Number(1.0));
}

Length ClampDistance(const Length d) {
  return max(d, 0.0 * m);
}

Length ClampRadius(const AtmosphereParameters atmosphere, const Length r) {
  return clamp(r, atmosphere.bottom_radius, atmosphere.top_radius);
}

Length SafeSqrt(const Area a) {
  return sqrt(max(a, 0.0 * m2));
}

Length DistanceToTopAtmosphereBoundary(const AtmosphereParameters atmosphere,
    const Length r, const Number mu) {
  assert(r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  Area discriminant = r * r * (mu * mu - 1.0) +
      atmosphere.top_radius * atmosphere.top_radius;
  return ClampDistance(-r * mu + SafeSqrt(discriminant));
}

Length DistanceToBottomAtmosphereBoundary(const AtmosphereParameters atmosphere,
    const Length r, const Number mu) {
  assert(r >= atmosphere.bottom_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  Area discriminant = r * r * (mu * mu - 1.0) +
      atmosphere.bottom_radius * atmosphere.bottom_radius;
  return ClampDistance(-r * mu - SafeSqrt(discriminant));
}

bool RayIntersectsGround(const AtmosphereParameters atmosphere,
    const Length r, const Number mu) {
  assert(r >= atmosphere.bottom_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  return mu < 0.0 && r * r * (mu * mu - 1.0) +
      atmosphere.bottom_radius * atmosphere.bottom_radius >= 0.0 * m2;
}

Number GetTextureCoordFromUnitRange(const Number x, const int texture_size) {
  return 0.5 / Number(texture_size) + x * (1.0 - 1.0 / Number(texture_size));
}

vec2 GetTransmittanceTextureUvFromRMu(const AtmosphereParameters atmosphere,
    const Length r, const Number mu) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  // Distance to top atmosphere boundary for a horizontal ray at ground level.
  Length H = sqrt(atmosphere.top_radius * atmosphere.top_radius -
      atmosphere.bottom_radius * atmosphere.bottom_radius);
  // Distance to the horizon.
  Length rho =
      SafeSqrt(r * r - atmosphere.bottom_radius * atmosphere.bottom_radius);
  // Distance to the top atmosphere boundary for the ray (r,mu), and its minimum
  // and maximum values over all mu - obtained for (r,1) and (r,mu_horizon).
  Length d = DistanceToTopAtmosphereBoundary(atmosphere, r, mu);
  Length d_min = atmosphere.top_radius - r;
  Length d_max = rho + H;
  Number x_mu = (d - d_min) / (d_max - d_min);
  Number x_r = rho / H;
  return vec2(GetTextureCoordFromUnitRange(x_mu, TRANSMITTANCE_TEXTURE_WIDTH),
              GetTextureCoordFromUnitRange(x_r, TRANSMITTANCE_TEXTURE_HEIGHT));
}

DimensionlessSpectrum GetTransmittanceToTopAtmosphereBoundary(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const Length r, const Number mu) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  vec2 uv = GetTransmittanceTextureUvFromRMu(atmosphere, r, mu);
  // @shotamatsuda: Added for the precomputation stage in half-float precision.
  #ifdef TRANSMITTANCE_PRECISION_LOG
  // Manually interpolate the transmittance instead of the optical depth.
  const vec2 size = vec2(TRANSMITTANCE_TEXTURE_WIDTH, TRANSMITTANCE_TEXTURE_HEIGHT);
  const vec3 texel_size = vec3(1.0 / size, 0.0);
  vec2 coord = (uv * size) - 0.5;
  vec2 i = (floor(coord) + 0.5) * texel_size.xy;
  vec2 f = fract(coord);
  vec4 t1 = exp(-texture(transmittance_texture, i));
  vec4 t2 = exp(-texture(transmittance_texture, i + texel_size.xz));
  vec4 t3 = exp(-texture(transmittance_texture, i + texel_size.zy));
  vec4 t4 = exp(-texture(transmittance_texture, i + texel_size.xy));
  return DimensionlessSpectrum(mix(mix(t1, t2, f.x), mix(t3, t4, f.x), f.y));
  #else // TRANSMITTANCE_PRECISION_LOG
  return DimensionlessSpectrum(texture(transmittance_texture, uv));
  #endif // TRANSMITTANCE_PRECISION_LOG
}

DimensionlessSpectrum GetTransmittance(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const Length r, const Number mu, const Length d,
    const bool ray_r_mu_intersects_ground) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  assert(d >= 0.0 * m);

  Length r_d = ClampRadius(atmosphere, sqrt(d * d + 2.0 * r * mu * d + r * r));
  Number mu_d = ClampCosine((r * mu + d) / r_d);

  if (ray_r_mu_intersects_ground) {
    return min(
        GetTransmittanceToTopAtmosphereBoundary(
            atmosphere, transmittance_texture, r_d, -mu_d) /
        GetTransmittanceToTopAtmosphereBoundary(
            atmosphere, transmittance_texture, r, -mu),
        DimensionlessSpectrum(1.0));
  } else {
    return min(
        GetTransmittanceToTopAtmosphereBoundary(
            atmosphere, transmittance_texture, r, mu) /
        GetTransmittanceToTopAtmosphereBoundary(
            atmosphere, transmittance_texture, r_d, mu_d),
        DimensionlessSpectrum(1.0));
  }
}

DimensionlessSpectrum GetTransmittanceToSun(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const Length r, const Number mu_s) {
  Number sin_theta_h = atmosphere.bottom_radius / r;
  Number cos_theta_h = -sqrt(max(1.0 - sin_theta_h * sin_theta_h, 0.0));
  return GetTransmittanceToTopAtmosphereBoundary(
          atmosphere, transmittance_texture, r, mu_s) *
      smoothstep(-sin_theta_h * atmosphere.sun_angular_radius / rad,
                 sin_theta_h * atmosphere.sun_angular_radius / rad,
                 mu_s - cos_theta_h);
}

InverseSolidAngle RayleighPhaseFunction(const Number nu) {
  InverseSolidAngle k = 3.0 / (16.0 * PI * sr);
  return k * (1.0 + nu * nu);
}

InverseSolidAngle MiePhaseFunction(const Number g, const Number nu) {
  InverseSolidAngle k = 3.0 / (8.0 * PI * sr) * (1.0 - g * g) / (2.0 + g * g);
  return k * (1.0 + nu * nu) / pow(1.0 + g * g - 2.0 * g * nu, 1.5);
}

vec4 GetScatteringTextureUvwzFromRMuMuSNu(const AtmosphereParameters atmosphere,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const bool ray_r_mu_intersects_ground) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  assert(mu_s >= -1.0 && mu_s <= 1.0);
  assert(nu >= -1.0 && nu <= 1.0);

  // Distance to top atmosphere boundary for a horizontal ray at ground level.
  Length H = sqrt(atmosphere.top_radius * atmosphere.top_radius -
      atmosphere.bottom_radius * atmosphere.bottom_radius);
  // Distance to the horizon.
  Length rho =
      SafeSqrt(r * r - atmosphere.bottom_radius * atmosphere.bottom_radius);
  Number u_r = GetTextureCoordFromUnitRange(rho / H, SCATTERING_TEXTURE_R_SIZE);

  // Discriminant of the quadratic equation for the intersections of the ray
  // (r,mu) with the ground (see RayIntersectsGround).
  Length r_mu = r * mu;
  Area discriminant =
      r_mu * r_mu - r * r + atmosphere.bottom_radius * atmosphere.bottom_radius;
  Number u_mu;
  if (ray_r_mu_intersects_ground) {
    // Distance to the ground for the ray (r,mu), and its minimum and maximum
    // values over all mu - obtained for (r,-1) and (r,mu_horizon).
    Length d = -r_mu - SafeSqrt(discriminant);
    Length d_min = r - atmosphere.bottom_radius;
    Length d_max = rho;
    u_mu = 0.5 - 0.5 * GetTextureCoordFromUnitRange(d_max == d_min ? 0.0 :
        (d - d_min) / (d_max - d_min), SCATTERING_TEXTURE_MU_SIZE / 2);
  } else {
    // Distance to the top atmosphere boundary for the ray (r,mu), and its
    // minimum and maximum values over all mu - obtained for (r,1) and
    // (r,mu_horizon).
    Length d = -r_mu + SafeSqrt(discriminant + H * H);
    Length d_min = atmosphere.top_radius - r;
    Length d_max = rho + H;
    u_mu = 0.5 + 0.5 * GetTextureCoordFromUnitRange(
        (d - d_min) / (d_max - d_min), SCATTERING_TEXTURE_MU_SIZE / 2);
  }

  Length d = DistanceToTopAtmosphereBoundary(
      atmosphere, atmosphere.bottom_radius, mu_s);
  Length d_min = atmosphere.top_radius - atmosphere.bottom_radius;
  Length d_max = H;
  Number a = (d - d_min) / (d_max - d_min);
  Length D = DistanceToTopAtmosphereBoundary(
      atmosphere, atmosphere.bottom_radius, atmosphere.mu_s_min);
  Number A = (D - d_min) / (d_max - d_min);
  // An ad-hoc function equal to 0 for mu_s = mu_s_min (because then d = D and
  // thus a = A), equal to 1 for mu_s = 1 (because then d = d_min and thus
  // a = 0), and with a large slope around mu_s = 0, to get more texture
  // samples near the horizon.
  Number u_mu_s = GetTextureCoordFromUnitRange(
      max(1.0 - a / A, 0.0) / (1.0 + a), SCATTERING_TEXTURE_MU_S_SIZE);

  Number u_nu = (nu + 1.0) / 2.0;
  return vec4(u_nu, u_mu_s, u_mu, u_r);
}

vec2 GetIrradianceTextureUvFromRMuS(const AtmosphereParameters atmosphere,
    const Length r, const Number mu_s) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu_s >= -1.0 && mu_s <= 1.0);
  Number x_r = (r - atmosphere.bottom_radius) /
      (atmosphere.top_radius - atmosphere.bottom_radius);
  Number x_mu_s = mu_s * 0.5 + 0.5;
  return vec2(GetTextureCoordFromUnitRange(x_mu_s, IRRADIANCE_TEXTURE_WIDTH),
              GetTextureCoordFromUnitRange(x_r, IRRADIANCE_TEXTURE_HEIGHT));
}

IrradianceSpectrum GetIrradiance(
    const AtmosphereParameters atmosphere,
    const IrradianceTexture irradiance_texture,
    const Length r, const Number mu_s) {
  vec2 uv = GetIrradianceTextureUvFromRMuS(atmosphere, r, mu_s);
  return IrradianceSpectrum(texture(irradiance_texture, uv));
}
`,G=`// Based on: https://github.com/ebruneton/precomputed_atmospheric_scattering/blob/master/atmosphere/definitions.glsl

/**
 * Copyright (c) 2017 Eric Bruneton
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 */

#define assert(x)

#define Length float
#define Wavelength float
#define Angle float
#define SolidAngle float
#define Power float
#define LuminousPower float

#define Number float
#define InverseLength float
#define Area float
#define Volume float
#define NumberDensity float
#define Irradiance float
#define Radiance float
#define SpectralPower float
#define SpectralIrradiance float
#define SpectralRadiance float
#define SpectralRadianceDensity float
#define ScatteringCoefficient float
#define InverseSolidAngle float
#define LuminousIntensity float
#define Luminance float
#define Illuminance float

// A generic function from Wavelength to some other type.
#define AbstractSpectrum vec3
// A function from Wavelength to Number.
#define DimensionlessSpectrum vec3
// A function from Wavelength to SpectralPower.
#define PowerSpectrum vec3
// A function from Wavelength to SpectralIrradiance.
#define IrradianceSpectrum vec3
// A function from Wavelength to SpectralRadiance.
#define RadianceSpectrum vec3
// A function from Wavelength to SpectralRadianceDensity.
#define RadianceDensitySpectrum vec3
// A function from Wavelength to ScatteringCoefficient.
#define ScatteringSpectrum vec3

// A position in 3D (3 length values).
#define Position vec3
// A unit direction vector in 3D (3 unit-less values).
#define Direction vec3
// A vector of 3 luminance values.
#define Luminance3 vec3
// A vector of 3 illuminance values.
#define Illuminance3 vec3

#define TransmittanceTexture sampler2D
#define AbstractScatteringTexture sampler3D
#define ReducedScatteringTexture sampler3D
#define ScatteringTexture sampler3D
#define ScatteringDensityTexture sampler3D
#define IrradianceTexture sampler2D

const Length m = 1.0;
const Wavelength nm = 1.0;
const Angle rad = 1.0;
const SolidAngle sr = 1.0;
const Power watt = 1.0;
const LuminousPower lm = 1.0;

#if !defined(PI)
const float PI = 3.14159265358979323846;
#endif // !defined(PI)

const Length km = 1000.0 * m;
const Area m2 = m * m;
const Volume m3 = m * m * m;
const Angle pi = PI * rad;
const Angle deg = pi / 180.0;
const Irradiance watt_per_square_meter = watt / m2;
const Radiance watt_per_square_meter_per_sr = watt / (m2 * sr);
const SpectralIrradiance watt_per_square_meter_per_nm = watt / (m2 * nm);
const SpectralRadiance watt_per_square_meter_per_sr_per_nm = watt / (m2 * sr * nm);
const SpectralRadianceDensity watt_per_cubic_meter_per_sr_per_nm = watt / (m3 * sr * nm);
const LuminousIntensity cd = lm / sr;
const LuminousIntensity kcd = 1000.0 * cd;
const Luminance cd_per_square_meter = cd / m2;
const Luminance kcd_per_square_meter = kcd / m2;

struct DensityProfileLayer {
  Length width;
  Number exp_term;
  InverseLength exp_scale;
  InverseLength linear_term;
  Number constant_term;
};

struct DensityProfile {
  DensityProfileLayer layers[2];
};

// See AtmosphereParameter.ts for further details.
struct AtmosphereParameters {
  IrradianceSpectrum solar_irradiance;
  Angle sun_angular_radius;
  Length bottom_radius;
  Length top_radius;
  DensityProfile rayleigh_density;
  ScatteringSpectrum rayleigh_scattering;
  DensityProfile mie_density;
  ScatteringSpectrum mie_scattering;
  ScatteringSpectrum mie_extinction;
  Number mie_phase_function_g;
  DensityProfile absorption_density;
  ScatteringSpectrum absorption_extinction;
  DimensionlessSpectrum ground_albedo;
  Number mu_s_min;
};
`,H=`// Based on: https://github.com/ebruneton/precomputed_atmospheric_scattering/blob/master/atmosphere/functions.glsl

/**
 * Copyright (c) 2017 Eric Bruneton
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 *
 * Precomputed Atmospheric Scattering
 * Copyright (c) 2008 INRIA
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 */

#ifdef COMBINED_SCATTERING_TEXTURES
vec3 GetExtrapolatedSingleMieScattering(
    const AtmosphereParameters atmosphere, const vec4 scattering) {
  // Algebraically this can never be negative, but rounding errors can produce
  // that effect for sufficiently short view rays.
  // @shotamatsuda: Avoid division by infinitesimal values.
  // See https://github.com/takram-design-engineering/three-geospatial/issues/47
  if (scattering.r < 1e-5) {
    return vec3(0.0);
  }
  return scattering.rgb * scattering.a / scattering.r *
	    (atmosphere.rayleigh_scattering.r / atmosphere.mie_scattering.r) *
	    (atmosphere.mie_scattering / atmosphere.rayleigh_scattering);
}
#endif // COMBINED_SCATTERING_TEXTURES

IrradianceSpectrum GetCombinedScattering(
    const AtmosphereParameters atmosphere,
    const ReducedScatteringTexture scattering_texture,
    const ReducedScatteringTexture single_mie_scattering_texture,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const bool ray_r_mu_intersects_ground,
    out IrradianceSpectrum single_mie_scattering) {
  vec4 uvwz = GetScatteringTextureUvwzFromRMuMuSNu(
      atmosphere, r, mu, mu_s, nu, ray_r_mu_intersects_ground);
  Number tex_coord_x = uvwz.x * Number(SCATTERING_TEXTURE_NU_SIZE - 1);
  Number tex_x = floor(tex_coord_x);
  Number lerp = tex_coord_x - tex_x;
  vec3 uvw0 = vec3((tex_x + uvwz.y) / Number(SCATTERING_TEXTURE_NU_SIZE),
      uvwz.z, uvwz.w);
  vec3 uvw1 = vec3((tex_x + 1.0 + uvwz.y) / Number(SCATTERING_TEXTURE_NU_SIZE),
      uvwz.z, uvwz.w);
#ifdef COMBINED_SCATTERING_TEXTURES
  vec4 combined_scattering =
      texture(scattering_texture, uvw0) * (1.0 - lerp) +
      texture(scattering_texture, uvw1) * lerp;
  IrradianceSpectrum scattering = IrradianceSpectrum(combined_scattering);
  single_mie_scattering =
      GetExtrapolatedSingleMieScattering(atmosphere, combined_scattering);
#else // COMBINED_SCATTERING_TEXTURES
  IrradianceSpectrum scattering = IrradianceSpectrum(
      texture(scattering_texture, uvw0) * (1.0 - lerp) +
      texture(scattering_texture, uvw1) * lerp);
  single_mie_scattering = IrradianceSpectrum(
      texture(single_mie_scattering_texture, uvw0) * (1.0 - lerp) +
      texture(single_mie_scattering_texture, uvw1) * lerp);
#endif // COMBINED_SCATTERING_TEXTURES
  return scattering;
}

// @shotamatsuda: Added for reading higher-order scattering texture.
#ifdef HAS_HIGHER_ORDER_SCATTERING_TEXTURE
IrradianceSpectrum GetScattering(
    const AtmosphereParameters atmosphere,
    const ReducedScatteringTexture scattering_texture,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const bool ray_r_mu_intersects_ground) {
  vec4 uvwz = GetScatteringTextureUvwzFromRMuMuSNu(
      atmosphere, r, mu, mu_s, nu, ray_r_mu_intersects_ground);
  Number tex_coord_x = uvwz.x * Number(SCATTERING_TEXTURE_NU_SIZE - 1);
  Number tex_x = floor(tex_coord_x);
  Number lerp = tex_coord_x - tex_x;
  vec3 uvw0 = vec3((tex_x + uvwz.y) / Number(SCATTERING_TEXTURE_NU_SIZE),
      uvwz.z, uvwz.w);
  vec3 uvw1 = vec3((tex_x + 1.0 + uvwz.y) / Number(SCATTERING_TEXTURE_NU_SIZE),
      uvwz.z, uvwz.w);
  IrradianceSpectrum scattering = IrradianceSpectrum(
      texture(scattering_texture, uvw0) * (1.0 - lerp) +
      texture(scattering_texture, uvw1) * lerp);
  return scattering;
}
#endif // HAS_HIGHER_ORDER_SCATTERING_TEXTURE

RadianceSpectrum GetSkyRadiance(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const ReducedScatteringTexture scattering_texture,
    const ReducedScatteringTexture single_mie_scattering_texture,
    Position camera, const Direction view_ray, const Length shadow_length,
    const Direction sun_direction,
    out DimensionlessSpectrum transmittance) {
  // Compute the distance to the top atmosphere boundary along the view ray,
  // assuming the viewer is in space (or NaN if the view ray does not intersect
  // the atmosphere).
  Length r = length(camera);
  Length rmu = dot(camera, view_ray);
  // @shotamatsuda: Use SafeSqrt instead.
  // See: https://github.com/takram-design-engineering/three-geospatial/pull/26
  Length distance_to_top_atmosphere_boundary = -rmu -
      SafeSqrt(rmu * rmu - r * r +
          atmosphere.top_radius * atmosphere.top_radius);
  // If the viewer is in space and the view ray intersects the atmosphere, move
  // the viewer to the top atmosphere boundary (along the view ray):
  if (distance_to_top_atmosphere_boundary > 0.0 * m) {
    camera = camera + view_ray * distance_to_top_atmosphere_boundary;
    r = atmosphere.top_radius;
    rmu += distance_to_top_atmosphere_boundary;
  } else if (r > atmosphere.top_radius) {
    // If the view ray does not intersect the atmosphere, simply return 0.
    transmittance = DimensionlessSpectrum(1.0);
    return RadianceSpectrum(0.0 * watt_per_square_meter_per_sr_per_nm);
  }
  // Compute the r, mu, mu_s and nu parameters needed for the texture lookups.
  Number mu = rmu / r;
  Number mu_s = dot(camera, sun_direction) / r;
  Number nu = dot(view_ray, sun_direction);

  // @shotamatsuda: For rendering points below the bottom atmosphere.
  #ifdef GROUND
  bool ray_r_mu_intersects_ground = RayIntersectsGround(atmosphere, r, mu);
  #else // GROUND
  bool ray_r_mu_intersects_ground = false;
  #endif // GROUND

  transmittance = ray_r_mu_intersects_ground ? DimensionlessSpectrum(0.0) :
      GetTransmittanceToTopAtmosphereBoundary(
          atmosphere, transmittance_texture, r, mu);
  IrradianceSpectrum single_mie_scattering;
  IrradianceSpectrum scattering;
  if (shadow_length == 0.0 * m) {
    scattering = GetCombinedScattering(
        atmosphere, scattering_texture, single_mie_scattering_texture,
        r, mu, mu_s, nu, ray_r_mu_intersects_ground,
        single_mie_scattering);
  } else {
    // Case of light shafts (shadow_length is the total length noted l in our
    // paper): we omit the scattering between the camera and the point at
    // distance l, by implementing Eq. (18) of the paper (shadow_transmittance
    // is the T(x,x_s) term, scattering is the S|x_s=x+lv term).
    Length d = shadow_length;
    Length r_p =
        ClampRadius(atmosphere, sqrt(d * d + 2.0 * r * mu * d + r * r));
    Number mu_p = (r * mu + d) / r_p;
    Number mu_s_p = (r * mu_s + d * nu) / r_p;

    scattering = GetCombinedScattering(
        atmosphere, scattering_texture, single_mie_scattering_texture,
        r_p, mu_p, mu_s_p, nu, ray_r_mu_intersects_ground,
        single_mie_scattering);
    DimensionlessSpectrum shadow_transmittance =
        GetTransmittance(atmosphere, transmittance_texture,
            r, mu, shadow_length, ray_r_mu_intersects_ground);
    // @shotamatsuda: Occlude only single Rayleigh scattering by the shadow.
#ifdef HAS_HIGHER_ORDER_SCATTERING_TEXTURE
    IrradianceSpectrum higher_order_scattering = GetScattering(
        atmosphere, higher_order_scattering_texture,
        r_p, mu_p, mu_s_p, nu, ray_r_mu_intersects_ground);
    IrradianceSpectrum single_scattering = scattering - higher_order_scattering;
    scattering = single_scattering * shadow_transmittance + higher_order_scattering;
#else // HAS_HIGHER_ORDER_SCATTERING_TEXTURE
    scattering = scattering * shadow_transmittance;
#endif // HAS_HIGHER_ORDER_SCATTERING_TEXTURE
    single_mie_scattering = single_mie_scattering * shadow_transmittance;
  }
  return scattering * RayleighPhaseFunction(nu) + single_mie_scattering *
      MiePhaseFunction(atmosphere.mie_phase_function_g, nu);
}

// @shotamatsuda: Returns the point on the ray closest to the origin.
vec3 ClosestPointOnRay(const Position camera, const Position point) {
  Position ray = point - camera;
  Number t = clamp(-dot(camera, ray) / dot(ray, ray), 0.0, 1.0);
  return camera + t * ray;
}

vec2 RaySphereIntersections(
    const Position camera, const Direction direction, const Length radius) {
  float b = 2.0 * dot(direction, camera);
  float c = dot(camera, camera) - radius * radius;
  float discriminant = b * b - 4.0 * c;
  float Q = sqrt(discriminant);
  return vec2(-b - Q, -b + Q) * 0.5;
}

// @shotamatsuda: Clip the view ray at the bottom atmosphere boundary.
bool ClipAtBottomAtmosphere(
    const AtmosphereParameters atmosphere,
    const Direction view_ray, inout Position camera, inout Position point) {
  const Length eps = 0.0;
  Length bottom_radius = atmosphere.bottom_radius + eps;
  Length r_camera = length(camera);
  Length r_point = length(point);
  bool camera_below = r_camera < bottom_radius;
  bool point_below = r_point < bottom_radius;

  vec2 t = RaySphereIntersections(camera, view_ray, bottom_radius);
  Position intersection = camera + view_ray * (camera_below ? t.y : t.x);
  camera = camera_below ? intersection : camera;
  point = point_below ? intersection : point;

  return camera_below && point_below;
}

RadianceSpectrum GetSkyRadianceToPoint(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const ReducedScatteringTexture scattering_texture,
    const ReducedScatteringTexture single_mie_scattering_texture,
    Position camera, Position point, const Length shadow_length,
    const Direction sun_direction, out DimensionlessSpectrum transmittance) {
  // @shotamatsuda: Avoid artifacts when the ray does not intersect the top
  // atmosphere boundary.
  if (length(ClosestPointOnRay(camera, point)) > atmosphere.top_radius) {
    transmittance = vec3(1.0);
    return vec3(0.0);
  }

  Direction view_ray = normalize(point - camera);
  if (ClipAtBottomAtmosphere(atmosphere, view_ray, camera, point)) {
    transmittance = vec3(1.0);
    return vec3(0.0);
  }

  // Compute the distance to the top atmosphere boundary along the view ray,
  // assuming the viewer is in space (or NaN if the view ray does not intersect
  // the atmosphere).
  Length r = length(camera);
  Length rmu = dot(camera, view_ray);
  // @shotamatsuda: Use SafeSqrt instead.
  // See: https://github.com/takram-design-engineering/three-geospatial/pull/26
  Length distance_to_top_atmosphere_boundary = -rmu -
      SafeSqrt(rmu * rmu - r * r +
          atmosphere.top_radius * atmosphere.top_radius);
  // If the viewer is in space and the view ray intersects the atmosphere, move
  // the viewer to the top atmosphere boundary (along the view ray):
  if (distance_to_top_atmosphere_boundary > 0.0 * m) {
    camera = camera + view_ray * distance_to_top_atmosphere_boundary;
    r = atmosphere.top_radius;
    rmu += distance_to_top_atmosphere_boundary;
  }

  // Compute the r, mu, mu_s and nu parameters for the first texture lookup.
  Number mu = rmu / r;
  Number mu_s = dot(camera, sun_direction) / r;
  Number nu = dot(view_ray, sun_direction);
  Length d = length(point - camera);
  bool ray_r_mu_intersects_ground = RayIntersectsGround(atmosphere, r, mu);

  // @shotamatsuda: Hack to avoid rendering artifacts near the horizon, due to
  // finite atmosphere texture resolution and finite floating point precision.
  // See: https://github.com/ebruneton/precomputed_atmospheric_scattering/pull/32
  if (!ray_r_mu_intersects_ground) {
    Number mu_horizon = -SafeSqrt(1.0 -
        (atmosphere.bottom_radius * atmosphere.bottom_radius) / (r * r));
    const Number eps = 0.004;
    mu = max(mu, mu_horizon + eps);
  }

  transmittance = GetTransmittance(atmosphere, transmittance_texture,
      r, mu, d, ray_r_mu_intersects_ground);

  IrradianceSpectrum single_mie_scattering;
  IrradianceSpectrum scattering = GetCombinedScattering(
      atmosphere, scattering_texture, single_mie_scattering_texture,
      r, mu, mu_s, nu, ray_r_mu_intersects_ground,
      single_mie_scattering);

  // Compute the r, mu, mu_s and nu parameters for the second texture lookup.
  // If shadow_length is not 0 (case of light shafts), we want to ignore the
  // scattering along the last shadow_length meters of the view ray, which we
  // do by subtracting shadow_length from d (this way scattering_p is equal to
  // the S|x_s=x_0-lv term in Eq. (17) of our paper).
  d = max(d - shadow_length, 0.0 * m);
  Length r_p = ClampRadius(atmosphere, sqrt(d * d + 2.0 * r * mu * d + r * r));
  Number mu_p = (r * mu + d) / r_p;
  Number mu_s_p = (r * mu_s + d * nu) / r_p;

  IrradianceSpectrum single_mie_scattering_p;
  IrradianceSpectrum scattering_p = GetCombinedScattering(
      atmosphere, scattering_texture, single_mie_scattering_texture,
      r_p, mu_p, mu_s_p, nu, ray_r_mu_intersects_ground,
      single_mie_scattering_p);

  // Combine the lookup results to get the scattering between camera and point.
  DimensionlessSpectrum shadow_transmittance = transmittance;
  if (shadow_length > 0.0 * m) {
    // This is the T(x,x_s) term in Eq. (17) of our paper, for light shafts.
    shadow_transmittance = GetTransmittance(atmosphere, transmittance_texture,
        r, mu, d, ray_r_mu_intersects_ground);
  }
  // @shotamatsuda: Occlude only single Rayleigh scattering by the shadow.
#ifdef HAS_HIGHER_ORDER_SCATTERING_TEXTURE
  IrradianceSpectrum higher_order_scattering = GetScattering(
      atmosphere, higher_order_scattering_texture,
      r, mu, mu_s, nu, ray_r_mu_intersects_ground);
  IrradianceSpectrum single_scattering = scattering - higher_order_scattering;
  IrradianceSpectrum higher_order_scattering_p = GetScattering(
      atmosphere, higher_order_scattering_texture,
      r_p, mu_p, mu_s_p, nu, ray_r_mu_intersects_ground);
  IrradianceSpectrum single_scattering_p =
      scattering_p - higher_order_scattering_p;
  scattering =
      single_scattering - shadow_transmittance * single_scattering_p +
      higher_order_scattering - transmittance * higher_order_scattering_p;
#else // HAS_HIGHER_ORDER_SCATTERING_TEXTURE
  scattering = scattering - shadow_transmittance * scattering_p;
#endif // HAS_HIGHER_ORDER_SCATTERING_TEXTURE

  single_mie_scattering =
      single_mie_scattering - shadow_transmittance * single_mie_scattering_p;
#ifdef COMBINED_SCATTERING_TEXTURES
  single_mie_scattering = GetExtrapolatedSingleMieScattering(
      atmosphere, vec4(scattering, single_mie_scattering.r));
#endif // COMBINED_SCATTERING_TEXTURES

  // Hack to avoid rendering artifacts when the sun is below the horizon.
  single_mie_scattering = single_mie_scattering *
      smoothstep(Number(0.0), Number(0.01), mu_s);

  return scattering * RayleighPhaseFunction(nu) + single_mie_scattering *
      MiePhaseFunction(atmosphere.mie_phase_function_g, nu);
}

IrradianceSpectrum GetSunAndSkyIrradiance(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const IrradianceTexture irradiance_texture,
    const Position point, const Direction normal, const Direction sun_direction,
    out IrradianceSpectrum sky_irradiance) {
  Length r = length(point);
  Number mu_s = dot(point, sun_direction) / r;

  // Indirect irradiance (approximated if the surface is not horizontal).
  sky_irradiance = GetIrradiance(atmosphere, irradiance_texture, r, mu_s) *
      (1.0 + dot(normal, point) / r) * 0.5;

  // Direct irradiance.
  return atmosphere.solar_irradiance *
      GetTransmittanceToSun(
          atmosphere, transmittance_texture, r, mu_s) *
      max(dot(normal, sun_direction), 0.0);
}

// @shotamatsuda: Added for the clouds.
IrradianceSpectrum GetSunAndSkyScalarIrradiance(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const IrradianceTexture irradiance_texture,
    const Position point, const Direction sun_direction,
    out IrradianceSpectrum sky_irradiance) {
  Length r = length(point);
  Number mu_s = dot(point, sun_direction) / r;

  // Indirect irradiance. Integral over sphere yields 2π.
  sky_irradiance = GetIrradiance(atmosphere, irradiance_texture, r, mu_s) *
      2.0 * PI;

  // Direct irradiance. Omit the cosine term.
  return atmosphere.solar_irradiance *
      GetTransmittanceToSun(atmosphere, transmittance_texture, r, mu_s);
}

Luminance3 GetSolarLuminance() {
  return ATMOSPHERE.solar_irradiance /
      (PI * ATMOSPHERE.sun_angular_radius * ATMOSPHERE.sun_angular_radius) *
      SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

Luminance3 GetSkyLuminance(
    const Position camera, Direction view_ray, const Length shadow_length,
    const Direction sun_direction, out DimensionlessSpectrum transmittance) {
  return GetSkyRadiance(ATMOSPHERE, transmittance_texture,
      scattering_texture, single_mie_scattering_texture,
      camera, view_ray, shadow_length, sun_direction,
      transmittance) * SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

Luminance3 GetSkyLuminanceToPoint(
    const Position camera, const Position point, const Length shadow_length,
    const Direction sun_direction, out DimensionlessSpectrum transmittance) {
  return GetSkyRadianceToPoint(ATMOSPHERE, transmittance_texture,
      scattering_texture, single_mie_scattering_texture,
      camera, point, shadow_length, sun_direction, transmittance) *
      SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

Illuminance3 GetSunAndSkyIlluminance(
    const Position p, const Direction normal, const Direction sun_direction,
    out IrradianceSpectrum sky_irradiance) {
  IrradianceSpectrum sun_irradiance = GetSunAndSkyIrradiance(
      ATMOSPHERE, transmittance_texture, irradiance_texture, p, normal,
      sun_direction, sky_irradiance);
  sky_irradiance *= SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
  return sun_irradiance * SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

// @shotamatsuda: Added for the clouds.
Illuminance3 GetSunAndSkyScalarIlluminance(
    const Position p, const Direction sun_direction,
    out IrradianceSpectrum sky_irradiance) {
  IrradianceSpectrum sun_irradiance = GetSunAndSkyScalarIrradiance(
      ATMOSPHERE, transmittance_texture, irradiance_texture, p,
      sun_direction, sky_irradiance);
  sky_irradiance *= SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
  return sun_irradiance * SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

#define GetSolarRadiance GetSolarLuminance
#define GetSkyRadiance GetSkyLuminance
#define GetSkyRadianceToPoint GetSkyLuminanceToPoint
#define GetSunAndSkyIrradiance GetSunAndSkyIlluminance
#define GetSunAndSkyScalarIrradiance GetSunAndSkyScalarIlluminance
`,I=`// Based on: https://github.com/ebruneton/precomputed_atmospheric_scattering/blob/master/atmosphere/functions.glsl

/**
 * Copyright (c) 2017 Eric Bruneton
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 *
 * Precomputed Atmospheric Scattering
 * Copyright (c) 2008 INRIA
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 */

Number GetLayerDensity(const DensityProfileLayer layer, const Length altitude) {
  Number density = layer.exp_term * exp(layer.exp_scale * altitude) +
      layer.linear_term * altitude + layer.constant_term;
  return clamp(density, Number(0.0), Number(1.0));
}

Number GetProfileDensity(const DensityProfile profile, const Length altitude) {
  DensityProfileLayer layers[2] = profile.layers;
  return altitude < layers[0].width
    ? GetLayerDensity(layers[0], altitude)
    : GetLayerDensity(layers[1], altitude);
}

Length ComputeOpticalLengthToTopAtmosphereBoundary(
    const AtmosphereParameters atmosphere, const DensityProfile profile,
    const Length r, const Number mu) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  // Number of intervals for the numerical integration.
  const int SAMPLE_COUNT = 500;
  // The integration step, i.e. the length of each integration interval.
  Length dx =
      DistanceToTopAtmosphereBoundary(atmosphere, r, mu) / Number(SAMPLE_COUNT);
  // Integration loop.
  Length result = 0.0 * m;
  for (int i = 0; i <= SAMPLE_COUNT; ++i) {
    Length d_i = Number(i) * dx;
    // Distance between the current sample point and the planet center.
    Length r_i = sqrt(d_i * d_i + 2.0 * r * mu * d_i + r * r);
    // Number density at the current sample point (divided by the number density
    // at the bottom of the atmosphere, yielding a dimensionless number).
    Number y_i = GetProfileDensity(profile, r_i - atmosphere.bottom_radius);
    // Sample weight (from the trapezoidal rule).
    Number weight_i = i == 0 || i == SAMPLE_COUNT ? 0.5 : 1.0;
    result += y_i * weight_i * dx;
  }
  return result;
}

DimensionlessSpectrum ComputeTransmittanceToTopAtmosphereBoundary(
    const AtmosphereParameters atmosphere, const Length r, const Number mu) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  vec3 optical_depth = (
      atmosphere.rayleigh_scattering *
          ComputeOpticalLengthToTopAtmosphereBoundary(
              atmosphere, atmosphere.rayleigh_density, r, mu) +
      atmosphere.mie_extinction *
          ComputeOpticalLengthToTopAtmosphereBoundary(
              atmosphere, atmosphere.mie_density, r, mu) +
      atmosphere.absorption_extinction *
          ComputeOpticalLengthToTopAtmosphereBoundary(
              atmosphere, atmosphere.absorption_density, r, mu));
  // @shotamatsuda: Added for the precomputation stage in half-float precision.
  #ifdef TRANSMITTANCE_PRECISION_LOG
  return optical_depth;
  #else // TRANSMITTANCE_PRECISION_LOG
  return exp(-optical_depth);
  #endif // TRANSMITTANCE_PRECISION_LOG
}

Number GetUnitRangeFromTextureCoord(const Number u, const int texture_size) {
  return (u - 0.5 / Number(texture_size)) / (1.0 - 1.0 / Number(texture_size));
}

void GetRMuFromTransmittanceTextureUv(const AtmosphereParameters atmosphere,
    const vec2 uv, out Length r, out Number mu) {
  assert(uv.x >= 0.0 && uv.x <= 1.0);
  assert(uv.y >= 0.0 && uv.y <= 1.0);
  Number x_mu = GetUnitRangeFromTextureCoord(uv.x, TRANSMITTANCE_TEXTURE_WIDTH);
  Number x_r = GetUnitRangeFromTextureCoord(uv.y, TRANSMITTANCE_TEXTURE_HEIGHT);
  // Distance to top atmosphere boundary for a horizontal ray at ground level.
  Length H = sqrt(atmosphere.top_radius * atmosphere.top_radius -
      atmosphere.bottom_radius * atmosphere.bottom_radius);
  // Distance to the horizon, from which we can compute r:
  Length rho = H * x_r;
  r = sqrt(rho * rho + atmosphere.bottom_radius * atmosphere.bottom_radius);
  // Distance to the top atmosphere boundary for the ray (r,mu), and its minimum
  // and maximum values over all mu - obtained for (r,1) and (r,mu_horizon) -
  // from which we can recover mu:
  Length d_min = atmosphere.top_radius - r;
  Length d_max = rho + H;
  Length d = d_min + x_mu * (d_max - d_min);
  mu = d == 0.0 * m ? Number(1.0) : (H * H - rho * rho - d * d) / (2.0 * r * d);
  mu = ClampCosine(mu);
}

DimensionlessSpectrum ComputeTransmittanceToTopAtmosphereBoundaryTexture(
    const AtmosphereParameters atmosphere, const vec2 frag_coord) {
  const vec2 TRANSMITTANCE_TEXTURE_SIZE =
      vec2(TRANSMITTANCE_TEXTURE_WIDTH, TRANSMITTANCE_TEXTURE_HEIGHT);
  Length r;
  Number mu;
  GetRMuFromTransmittanceTextureUv(
      atmosphere, frag_coord / TRANSMITTANCE_TEXTURE_SIZE, r, mu);
  return ComputeTransmittanceToTopAtmosphereBoundary(atmosphere, r, mu);
}

void ComputeSingleScatteringIntegrand(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const Length d, const bool ray_r_mu_intersects_ground,
    out DimensionlessSpectrum rayleigh, out DimensionlessSpectrum mie) {
  Length r_d = ClampRadius(atmosphere, sqrt(d * d + 2.0 * r * mu * d + r * r));
  Number mu_s_d = ClampCosine((r * mu_s + d * nu) / r_d);
  DimensionlessSpectrum transmittance =
      GetTransmittance(
          atmosphere, transmittance_texture, r, mu, d,
          ray_r_mu_intersects_ground) *
      GetTransmittanceToSun(
          atmosphere, transmittance_texture, r_d, mu_s_d);
  rayleigh = transmittance * GetProfileDensity(
      atmosphere.rayleigh_density, r_d - atmosphere.bottom_radius);
  mie = transmittance * GetProfileDensity(
      atmosphere.mie_density, r_d - atmosphere.bottom_radius);
}

Length DistanceToNearestAtmosphereBoundary(const AtmosphereParameters atmosphere,
    Length r, Number mu, bool ray_r_mu_intersects_ground) {
  if (ray_r_mu_intersects_ground) {
    return DistanceToBottomAtmosphereBoundary(atmosphere, r, mu);
  } else {
    return DistanceToTopAtmosphereBoundary(atmosphere, r, mu);
  }
}

void ComputeSingleScattering(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const bool ray_r_mu_intersects_ground,
    out IrradianceSpectrum rayleigh, out IrradianceSpectrum mie) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  assert(mu_s >= -1.0 && mu_s <= 1.0);
  assert(nu >= -1.0 && nu <= 1.0);

  // Number of intervals for the numerical integration.
  const int SAMPLE_COUNT = 50;
  // The integration step, i.e. the length of each integration interval.
  Length dx =
      DistanceToNearestAtmosphereBoundary(atmosphere, r, mu,
          ray_r_mu_intersects_ground) / Number(SAMPLE_COUNT);
  // Integration loop.
  DimensionlessSpectrum rayleigh_sum = DimensionlessSpectrum(0.0);
  DimensionlessSpectrum mie_sum = DimensionlessSpectrum(0.0);
  for (int i = 0; i <= SAMPLE_COUNT; ++i) {
    Length d_i = Number(i) * dx;
    // The Rayleigh and Mie single scattering at the current sample point.
    DimensionlessSpectrum rayleigh_i;
    DimensionlessSpectrum mie_i;
    ComputeSingleScatteringIntegrand(atmosphere, transmittance_texture,
        r, mu, mu_s, nu, d_i, ray_r_mu_intersects_ground, rayleigh_i, mie_i);
    // Sample weight (from the trapezoidal rule).
    Number weight_i = (i == 0 || i == SAMPLE_COUNT) ? 0.5 : 1.0;
    rayleigh_sum += rayleigh_i * weight_i;
    mie_sum += mie_i * weight_i;
  }
  rayleigh = rayleigh_sum * dx * atmosphere.solar_irradiance *
      atmosphere.rayleigh_scattering;
  mie = mie_sum * dx * atmosphere.solar_irradiance * atmosphere.mie_scattering;
}

void GetRMuMuSNuFromScatteringTextureUvwz(const AtmosphereParameters atmosphere,
    const vec4 uvwz, out Length r, out Number mu, out Number mu_s,
    out Number nu, out bool ray_r_mu_intersects_ground) {
  assert(uvwz.x >= 0.0 && uvwz.x <= 1.0);
  assert(uvwz.y >= 0.0 && uvwz.y <= 1.0);
  assert(uvwz.z >= 0.0 && uvwz.z <= 1.0);
  assert(uvwz.w >= 0.0 && uvwz.w <= 1.0);

  // Distance to top atmosphere boundary for a horizontal ray at ground level.
  Length H = sqrt(atmosphere.top_radius * atmosphere.top_radius -
      atmosphere.bottom_radius * atmosphere.bottom_radius);
  // Distance to the horizon.
  Length rho =
      H * GetUnitRangeFromTextureCoord(uvwz.w, SCATTERING_TEXTURE_R_SIZE);
  r = sqrt(rho * rho + atmosphere.bottom_radius * atmosphere.bottom_radius);

  if (uvwz.z < 0.5) {
    // Distance to the ground for the ray (r,mu), and its minimum and maximum
    // values over all mu - obtained for (r,-1) and (r,mu_horizon) - from which
    // we can recover mu:
    Length d_min = r - atmosphere.bottom_radius;
    Length d_max = rho;
    Length d = d_min + (d_max - d_min) * GetUnitRangeFromTextureCoord(
        1.0 - 2.0 * uvwz.z, SCATTERING_TEXTURE_MU_SIZE / 2);
    mu = d == 0.0 * m ? Number(-1.0) :
        ClampCosine(-(rho * rho + d * d) / (2.0 * r * d));
    ray_r_mu_intersects_ground = true;
  } else {
    // Distance to the top atmosphere boundary for the ray (r,mu), and its
    // minimum and maximum values over all mu - obtained for (r,1) and
    // (r,mu_horizon) - from which we can recover mu:
    Length d_min = atmosphere.top_radius - r;
    Length d_max = rho + H;
    Length d = d_min + (d_max - d_min) * GetUnitRangeFromTextureCoord(
        2.0 * uvwz.z - 1.0, SCATTERING_TEXTURE_MU_SIZE / 2);
    mu = d == 0.0 * m ? Number(1.0) :
        ClampCosine((H * H - rho * rho - d * d) / (2.0 * r * d));
    ray_r_mu_intersects_ground = false;
  }

  Number x_mu_s =
      GetUnitRangeFromTextureCoord(uvwz.y, SCATTERING_TEXTURE_MU_S_SIZE);
  Length d_min = atmosphere.top_radius - atmosphere.bottom_radius;
  Length d_max = H;
  Length D = DistanceToTopAtmosphereBoundary(
      atmosphere, atmosphere.bottom_radius, atmosphere.mu_s_min);
  Number A = (D - d_min) / (d_max - d_min);
  Number a = (A - x_mu_s * A) / (1.0 + x_mu_s * A);
  Length d = d_min + min(a, A) * (d_max - d_min);
  mu_s = d == 0.0 * m ? Number(1.0) :
     ClampCosine((H * H - d * d) / (2.0 * atmosphere.bottom_radius * d));

  nu = ClampCosine(uvwz.x * 2.0 - 1.0);
}

void GetRMuMuSNuFromScatteringTextureFragCoord(
    const AtmosphereParameters atmosphere, const vec3 frag_coord,
    out Length r, out Number mu, out Number mu_s, out Number nu,
    out bool ray_r_mu_intersects_ground) {
  const vec4 SCATTERING_TEXTURE_SIZE = vec4(
      SCATTERING_TEXTURE_NU_SIZE - 1,
      SCATTERING_TEXTURE_MU_S_SIZE,
      SCATTERING_TEXTURE_MU_SIZE,
      SCATTERING_TEXTURE_R_SIZE);
  Number frag_coord_nu =
      floor(frag_coord.x / Number(SCATTERING_TEXTURE_MU_S_SIZE));
  Number frag_coord_mu_s =
      mod(frag_coord.x, Number(SCATTERING_TEXTURE_MU_S_SIZE));
  vec4 uvwz =
      vec4(frag_coord_nu, frag_coord_mu_s, frag_coord.y, frag_coord.z) /
          SCATTERING_TEXTURE_SIZE;
  GetRMuMuSNuFromScatteringTextureUvwz(
      atmosphere, uvwz, r, mu, mu_s, nu, ray_r_mu_intersects_ground);
  // Clamp nu to its valid range of values, given mu and mu_s.
  nu = clamp(nu, mu * mu_s - sqrt((1.0 - mu * mu) * (1.0 - mu_s * mu_s)),
      mu * mu_s + sqrt((1.0 - mu * mu) * (1.0 - mu_s * mu_s)));
}

void ComputeSingleScatteringTexture(const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture, const vec3 frag_coord,
    out IrradianceSpectrum rayleigh, out IrradianceSpectrum mie) {
  Length r;
  Number mu;
  Number mu_s;
  Number nu;
  bool ray_r_mu_intersects_ground;
  GetRMuMuSNuFromScatteringTextureFragCoord(atmosphere, frag_coord,
      r, mu, mu_s, nu, ray_r_mu_intersects_ground);
  ComputeSingleScattering(atmosphere, transmittance_texture,
      r, mu, mu_s, nu, ray_r_mu_intersects_ground, rayleigh, mie);
}

AbstractSpectrum GetScattering(
    const AtmosphereParameters atmosphere,
    const AbstractScatteringTexture scattering_texture,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const bool ray_r_mu_intersects_ground) {
  vec4 uvwz = GetScatteringTextureUvwzFromRMuMuSNu(
      atmosphere, r, mu, mu_s, nu, ray_r_mu_intersects_ground);
  Number tex_coord_x = uvwz.x * Number(SCATTERING_TEXTURE_NU_SIZE - 1);
  Number tex_x = floor(tex_coord_x);
  Number lerp = tex_coord_x - tex_x;
  vec3 uvw0 = vec3((tex_x + uvwz.y) / Number(SCATTERING_TEXTURE_NU_SIZE),
      uvwz.z, uvwz.w);
  vec3 uvw1 = vec3((tex_x + 1.0 + uvwz.y) / Number(SCATTERING_TEXTURE_NU_SIZE),
      uvwz.z, uvwz.w);
  return AbstractSpectrum(texture(scattering_texture, uvw0) * (1.0 - lerp) +
      texture(scattering_texture, uvw1) * lerp);
}

RadianceSpectrum GetScattering(
    const AtmosphereParameters atmosphere,
    const ReducedScatteringTexture single_rayleigh_scattering_texture,
    const ReducedScatteringTexture single_mie_scattering_texture,
    const ScatteringTexture multiple_scattering_texture,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const bool ray_r_mu_intersects_ground,
    const int scattering_order) {
  if (scattering_order == 1) {
    IrradianceSpectrum rayleigh = GetScattering(
        atmosphere, single_rayleigh_scattering_texture, r, mu, mu_s, nu,
        ray_r_mu_intersects_ground);
    IrradianceSpectrum mie = GetScattering(
        atmosphere, single_mie_scattering_texture, r, mu, mu_s, nu,
        ray_r_mu_intersects_ground);
    return rayleigh * RayleighPhaseFunction(nu) +
        mie * MiePhaseFunction(atmosphere.mie_phase_function_g, nu);
  } else {
    return GetScattering(
        atmosphere, multiple_scattering_texture, r, mu, mu_s, nu,
        ray_r_mu_intersects_ground);
  }
}

IrradianceSpectrum GetIrradiance(
    const AtmosphereParameters atmosphere,
    const IrradianceTexture irradiance_texture,
    const Length r, const Number mu_s);

RadianceDensitySpectrum ComputeScatteringDensity(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const ReducedScatteringTexture single_rayleigh_scattering_texture,
    const ReducedScatteringTexture single_mie_scattering_texture,
    const ScatteringTexture multiple_scattering_texture,
    const IrradianceTexture irradiance_texture,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const int scattering_order) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  assert(mu_s >= -1.0 && mu_s <= 1.0);
  assert(nu >= -1.0 && nu <= 1.0);
  assert(scattering_order >= 2);

  // Compute unit direction vectors for the zenith, the view direction omega and
  // and the sun direction omega_s, such that the cosine of the view-zenith
  // angle is mu, the cosine of the sun-zenith angle is mu_s, and the cosine of
  // the view-sun angle is nu. The goal is to simplify computations below.
  vec3 zenith_direction = vec3(0.0, 0.0, 1.0);
  vec3 omega = vec3(sqrt(1.0 - mu * mu), 0.0, mu);
  Number sun_dir_x = omega.x == 0.0 ? 0.0 : (nu - mu * mu_s) / omega.x;
  Number sun_dir_y = sqrt(max(1.0 - sun_dir_x * sun_dir_x - mu_s * mu_s, 0.0));
  vec3 omega_s = vec3(sun_dir_x, sun_dir_y, mu_s);

  const int SAMPLE_COUNT = 16;
  const Angle dphi = pi / Number(SAMPLE_COUNT);
  const Angle dtheta = pi / Number(SAMPLE_COUNT);
  RadianceDensitySpectrum rayleigh_mie =
      RadianceDensitySpectrum(0.0 * watt_per_cubic_meter_per_sr_per_nm);

  // Nested loops for the integral over all the incident directions omega_i.
  for (int l = 0; l < SAMPLE_COUNT; ++l) {
    Angle theta = (Number(l) + 0.5) * dtheta;
    Number cos_theta = cos(theta);
    Number sin_theta = sin(theta);
    bool ray_r_theta_intersects_ground =
        RayIntersectsGround(atmosphere, r, cos_theta);

    // The distance and transmittance to the ground only depend on theta, so we
    // can compute them in the outer loop for efficiency.
    Length distance_to_ground = 0.0 * m;
    DimensionlessSpectrum transmittance_to_ground = DimensionlessSpectrum(0.0);
    DimensionlessSpectrum ground_albedo = DimensionlessSpectrum(0.0);
    if (ray_r_theta_intersects_ground) {
      distance_to_ground =
          DistanceToBottomAtmosphereBoundary(atmosphere, r, cos_theta);
      transmittance_to_ground =
          GetTransmittance(atmosphere, transmittance_texture, r, cos_theta,
              distance_to_ground, true /* ray_intersects_ground */);
      ground_albedo = atmosphere.ground_albedo;
    }

    for (int m = 0; m < 2 * SAMPLE_COUNT; ++m) {
      Angle phi = (Number(m) + 0.5) * dphi;
      vec3 omega_i =
          vec3(cos(phi) * sin_theta, sin(phi) * sin_theta, cos_theta);
      SolidAngle domega_i = (dtheta / rad) * (dphi / rad) * sin(theta) * sr;

      // The radiance L_i arriving from direction omega_i after n-1 bounces is
      // the sum of a term given by the precomputed scattering texture for the
      // (n-1)-th order:
      Number nu1 = dot(omega_s, omega_i);
      RadianceSpectrum incident_radiance = GetScattering(atmosphere,
          single_rayleigh_scattering_texture, single_mie_scattering_texture,
          multiple_scattering_texture, r, omega_i.z, mu_s, nu1,
          ray_r_theta_intersects_ground, scattering_order - 1);

      // and of the contribution from the light paths with n-1 bounces and whose
      // last bounce is on the ground. This contribution is the product of the
      // transmittance to the ground, the ground albedo, the ground BRDF, and
      // the irradiance received on the ground after n-2 bounces.
      vec3 ground_normal =
          normalize(zenith_direction * r + omega_i * distance_to_ground);
      IrradianceSpectrum ground_irradiance = GetIrradiance(
          atmosphere, irradiance_texture, atmosphere.bottom_radius,
          dot(ground_normal, omega_s));
      incident_radiance += transmittance_to_ground *
          ground_albedo * (1.0 / (PI * sr)) * ground_irradiance;

      // The radiance finally scattered from direction omega_i towards direction
      // -omega is the product of the incident radiance, the scattering
      // coefficient, and the phase function for directions omega and omega_i
      // (all this summed over all particle types, i.e. Rayleigh and Mie).
      Number nu2 = dot(omega, omega_i);
      Number rayleigh_density = GetProfileDensity(
          atmosphere.rayleigh_density, r - atmosphere.bottom_radius);
      Number mie_density = GetProfileDensity(
          atmosphere.mie_density, r - atmosphere.bottom_radius);
      rayleigh_mie += incident_radiance * (
          atmosphere.rayleigh_scattering * rayleigh_density *
              RayleighPhaseFunction(nu2) +
          atmosphere.mie_scattering * mie_density *
              MiePhaseFunction(atmosphere.mie_phase_function_g, nu2)) *
          domega_i;
    }
  }
  return rayleigh_mie;
}

RadianceSpectrum ComputeMultipleScattering(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const ScatteringDensityTexture scattering_density_texture,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const bool ray_r_mu_intersects_ground) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  assert(mu_s >= -1.0 && mu_s <= 1.0);
  assert(nu >= -1.0 && nu <= 1.0);

  // Number of intervals for the numerical integration.
  const int SAMPLE_COUNT = 50;
  // The integration step, i.e. the length of each integration interval.
  Length dx =
      DistanceToNearestAtmosphereBoundary(
          atmosphere, r, mu, ray_r_mu_intersects_ground) /
              Number(SAMPLE_COUNT);
  // Integration loop.
  RadianceSpectrum rayleigh_mie_sum =
      RadianceSpectrum(0.0 * watt_per_square_meter_per_sr_per_nm);
  for (int i = 0; i <= SAMPLE_COUNT; ++i) {
    Length d_i = Number(i) * dx;

    // The r, mu and mu_s parameters at the current integration point (see the
    // single scattering section for a detailed explanation).
    Length r_i =
        ClampRadius(atmosphere, sqrt(d_i * d_i + 2.0 * r * mu * d_i + r * r));
    Number mu_i = ClampCosine((r * mu + d_i) / r_i);
    Number mu_s_i = ClampCosine((r * mu_s + d_i * nu) / r_i);

    // The Rayleigh and Mie multiple scattering at the current sample point.
    RadianceSpectrum rayleigh_mie_i =
        GetScattering(
            atmosphere, scattering_density_texture, r_i, mu_i, mu_s_i, nu,
            ray_r_mu_intersects_ground) *
        GetTransmittance(
            atmosphere, transmittance_texture, r, mu, d_i,
            ray_r_mu_intersects_ground) *
        dx;
    // Sample weight (from the trapezoidal rule).
    Number weight_i = (i == 0 || i == SAMPLE_COUNT) ? 0.5 : 1.0;
    rayleigh_mie_sum += rayleigh_mie_i * weight_i;
  }
  return rayleigh_mie_sum;
}

RadianceDensitySpectrum ComputeScatteringDensityTexture(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const ReducedScatteringTexture single_rayleigh_scattering_texture,
    const ReducedScatteringTexture single_mie_scattering_texture,
    const ScatteringTexture multiple_scattering_texture,
    const IrradianceTexture irradiance_texture,
    const vec3 frag_coord, const int scattering_order) {
  Length r;
  Number mu;
  Number mu_s;
  Number nu;
  bool ray_r_mu_intersects_ground;
  GetRMuMuSNuFromScatteringTextureFragCoord(atmosphere, frag_coord,
      r, mu, mu_s, nu, ray_r_mu_intersects_ground);
  return ComputeScatteringDensity(atmosphere, transmittance_texture,
      single_rayleigh_scattering_texture, single_mie_scattering_texture,
      multiple_scattering_texture, irradiance_texture, r, mu, mu_s, nu,
      scattering_order);
}

RadianceSpectrum ComputeMultipleScatteringTexture(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const ScatteringDensityTexture scattering_density_texture,
    const vec3 frag_coord, out Number nu) {
  Length r;
  Number mu;
  Number mu_s;
  bool ray_r_mu_intersects_ground;
  GetRMuMuSNuFromScatteringTextureFragCoord(atmosphere, frag_coord,
      r, mu, mu_s, nu, ray_r_mu_intersects_ground);
  return ComputeMultipleScattering(atmosphere, transmittance_texture,
      scattering_density_texture, r, mu, mu_s, nu,
      ray_r_mu_intersects_ground);
}

IrradianceSpectrum ComputeDirectIrradiance(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const Length r, const Number mu_s) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu_s >= -1.0 && mu_s <= 1.0);

  Number alpha_s = atmosphere.sun_angular_radius / rad;
  // Approximate average of the cosine factor mu_s over the visible fraction of
  // the Sun disc.
  Number average_cosine_factor =
    mu_s < -alpha_s ? 0.0 : (mu_s > alpha_s ? mu_s :
        (mu_s + alpha_s) * (mu_s + alpha_s) / (4.0 * alpha_s));

  return atmosphere.solar_irradiance *
      GetTransmittanceToTopAtmosphereBoundary(
          atmosphere, transmittance_texture, r, mu_s) * average_cosine_factor;

}

IrradianceSpectrum ComputeIndirectIrradiance(
    const AtmosphereParameters atmosphere,
    const ReducedScatteringTexture single_rayleigh_scattering_texture,
    const ReducedScatteringTexture single_mie_scattering_texture,
    const ScatteringTexture multiple_scattering_texture,
    const Length r, const Number mu_s, const int scattering_order) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu_s >= -1.0 && mu_s <= 1.0);
  assert(scattering_order >= 1);

  const int SAMPLE_COUNT = 32;
  const Angle dphi = pi / Number(SAMPLE_COUNT);
  const Angle dtheta = pi / Number(SAMPLE_COUNT);

  IrradianceSpectrum result =
      IrradianceSpectrum(0.0 * watt_per_square_meter_per_nm);
  vec3 omega_s = vec3(sqrt(1.0 - mu_s * mu_s), 0.0, mu_s);
  for (int j = 0; j < SAMPLE_COUNT / 2; ++j) {
    Angle theta = (Number(j) + 0.5) * dtheta;
    for (int i = 0; i < 2 * SAMPLE_COUNT; ++i) {
      Angle phi = (Number(i) + 0.5) * dphi;
      vec3 omega =
          vec3(cos(phi) * sin(theta), sin(phi) * sin(theta), cos(theta));
      SolidAngle domega = (dtheta / rad) * (dphi / rad) * sin(theta) * sr;

      Number nu = dot(omega, omega_s);
      result += GetScattering(atmosphere, single_rayleigh_scattering_texture,
          single_mie_scattering_texture, multiple_scattering_texture,
          r, omega.z, mu_s, nu, false /* ray_r_theta_intersects_ground */,
          scattering_order) *
              omega.z * domega;
    }
  }
  return result;
}

void GetRMuSFromIrradianceTextureUv(const AtmosphereParameters atmosphere,
    const vec2 uv, out Length r, out Number mu_s) {
  assert(uv.x >= 0.0 && uv.x <= 1.0);
  assert(uv.y >= 0.0 && uv.y <= 1.0);
  Number x_mu_s = GetUnitRangeFromTextureCoord(uv.x, IRRADIANCE_TEXTURE_WIDTH);
  Number x_r = GetUnitRangeFromTextureCoord(uv.y, IRRADIANCE_TEXTURE_HEIGHT);
  r = atmosphere.bottom_radius +
      x_r * (atmosphere.top_radius - atmosphere.bottom_radius);
  mu_s = ClampCosine(2.0 * x_mu_s - 1.0);
}

const vec2 IRRADIANCE_TEXTURE_SIZE =
    vec2(IRRADIANCE_TEXTURE_WIDTH, IRRADIANCE_TEXTURE_HEIGHT);

IrradianceSpectrum ComputeDirectIrradianceTexture(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const vec2 frag_coord) {
  Length r;
  Number mu_s;
  GetRMuSFromIrradianceTextureUv(
      atmosphere, frag_coord / IRRADIANCE_TEXTURE_SIZE, r, mu_s);
  return ComputeDirectIrradiance(atmosphere, transmittance_texture, r, mu_s);
}

IrradianceSpectrum ComputeIndirectIrradianceTexture(
    const AtmosphereParameters atmosphere,
    const ReducedScatteringTexture single_rayleigh_scattering_texture,
    const ReducedScatteringTexture single_mie_scattering_texture,
    const ScatteringTexture multiple_scattering_texture,
    const vec2 frag_coord, const int scattering_order) {
  Length r;
  Number mu_s;
  GetRMuSFromIrradianceTextureUv(
      atmosphere, frag_coord / IRRADIANCE_TEXTURE_SIZE, r, mu_s);
  return ComputeIndirectIrradiance(atmosphere,
      single_rayleigh_scattering_texture, single_mie_scattering_texture,
      multiple_scattering_texture, r, mu_s, scattering_order);
}
`;a.s(["_",0,F,"a",0,G,"b",0,I,"c",0,H],801705);let J=new o.cE(.2126,.7152,.0722),K=["solarIrradiance","sunAngularRadius","bottomRadius","topRadius","rayleighDensity","rayleighScattering","mieDensity","mieScattering","mieExtinction","miePhaseFunctionG","absorptionDensity","absorptionExtinction","groundAlbedo","muSMin","skyRadianceToLuminance","sunRadianceToLuminance"];class L{constructor(a,b,c,d,e){this.width=a,this.expTerm=b,this.expScale=c,this.linearTerm=d,this.constantTerm=e}toUniform(){return new o.MY({width:this.width,exp_term:this.expTerm,exp_scale:this.expScale,linear_term:this.linearTerm,constant_term:this.constantTerm})}}let M=class{constructor(a){this.solarIrradiance=new o.cE(1.474,1.8504,1.91198),this.sunAngularRadius=.004675,this.bottomRadius=636e4,this.topRadius=642e4,this.rayleighDensity=[new L(0,0,0,0,0),new L(0,1,-.125,0,0)],this.rayleighScattering=new o.cE(.005802,.013558,.0331),this.mieDensity=[new L(0,0,0,0,0),new L(0,1,-.833333,0,0)],this.mieScattering=new o.cE(.003996,.003996,.003996),this.mieExtinction=new o.cE(.00444,.00444,.00444),this.miePhaseFunctionG=.8,this.absorptionDensity=[new L(25,0,0,1/15,-2/3),new L(0,0,0,-1/15,8/3)],this.absorptionExtinction=new o.cE(65e-5,.001881,85e-6),this.groundAlbedo=new o.Es().setScalar(.1),this.muSMin=Math.cos((0,p.j)(120)),this.sunRadianceToLuminance=new o.cE(98242.786222,69954.398112,66475.012354),this.skyRadianceToLuminance=new o.cE(114974.916437,71305.954816,65310.548555),this.sunRadianceToRelativeLuminance=new o.cE,this.skyRadianceToRelativeLuminance=new o.cE,function(a,b){if(null!=b)for(let c of K){let d=b[c];null!=d&&(a[c]instanceof o.cE?a[c].copy(d):a[c]=d)}}(this,a);let b=J.dot(this.sunRadianceToLuminance);this.sunRadianceToRelativeLuminance.copy(this.sunRadianceToLuminance).divideScalar(b),this.skyRadianceToRelativeLuminance.copy(this.skyRadianceToLuminance).divideScalar(b)}toUniform(){return new o.MY({solar_irradiance:this.solarIrradiance,sun_angular_radius:this.sunAngularRadius,bottom_radius:.001*this.bottomRadius,top_radius:.001*this.topRadius,rayleigh_density:{layers:this.rayleighDensity.map(a=>a.toUniform().value)},rayleigh_scattering:this.rayleighScattering,mie_density:{layers:this.mieDensity.map(a=>a.toUniform().value)},mie_scattering:this.mieScattering,mie_extinction:this.mieExtinction,mie_phase_function_g:this.miePhaseFunctionG,absorption_density:{layers:this.absorptionDensity.map(a=>a.toUniform().value)},absorption_extinction:this.absorptionExtinction,ground_albedo:this.groundAlbedo,mu_s_min:this.muSMin})}};M.DEFAULT=new M;let N=`precision highp sampler2DArray;

#include "core/depth"
#include "core/math"
#include "core/packing"
#include "core/transform"
#ifdef HAS_SHADOW
#include "core/raySphereIntersection"
#include "core/cascadedShadowMaps"
#include "core/interleavedGradientNoise"
#include "core/vogelDisk"
#endif // HAS_SHADOW

#include "bruneton/definitions"

uniform AtmosphereParameters ATMOSPHERE;
uniform vec3 SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
uniform vec3 SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;

uniform sampler2D transmittance_texture;
uniform sampler3D scattering_texture;
uniform sampler2D irradiance_texture;
uniform sampler3D single_mie_scattering_texture;
uniform sampler3D higher_order_scattering_texture;

#include "bruneton/common"
#include "bruneton/runtime"

uniform sampler2D normalBuffer;

uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform mat4 inverseProjectionMatrix;
uniform mat4 inverseViewMatrix;
uniform float bottomRadius;
uniform mat4 worldToECEFMatrix;
uniform float geometricErrorCorrectionAmount;
uniform vec3 sunDirection;
uniform float cosSunAngularRadius;
uniform vec3 moonDirection;
uniform float moonAngularRadius;
uniform float lunarRadianceScale;
uniform float albedoScale;

#include "sky"

#ifdef HAS_LIGHTING_MASK
uniform sampler2D lightingMaskBuffer;
#endif // HAS_LIGHTING_MASK

// prettier-ignore
#define LIGHTING_MASK_CHANNEL_ LIGHTING_MASK_CHANNEL

#ifdef HAS_OVERLAY
uniform sampler2D overlayBuffer;
#endif // HAS_OVERLAY

#ifdef HAS_SHADOW
uniform sampler2DArray shadowBuffer;
uniform vec2 shadowIntervals[SHADOW_CASCADE_COUNT];
uniform mat4 shadowMatrices[SHADOW_CASCADE_COUNT];
uniform mat4 inverseShadowMatrices[SHADOW_CASCADE_COUNT];
uniform float shadowFar;
uniform float shadowTopHeight;
uniform float shadowRadius;
uniform sampler3D stbnTexture;
uniform int frame;
#endif // HAS_SHADOW

#ifdef HAS_SHADOW_LENGTH
uniform sampler2D shadowLengthBuffer;
#endif // HAS_SHADOW_LENGTH

varying vec3 vCameraPosition;
varying vec3 vRayDirection;
varying vec3 vGeometryAltitudeCorrection;
varying vec3 vEllipsoidRadiiSquared;

vec3 readNormal(const vec2 uv, out bool degenerate) {
  vec3 normal = texture(normalBuffer, uv).xyz;
  degenerate = normal == vec3(0.0);
  #ifdef OCT_ENCODED_NORMAL
  return unpackVec2ToNormal(normal.xy);
  #else // OCT_ENCODED_NORMAL
  return 2.0 * normal - 1.0;
  #endif // OCT_ENCODED_NORMAL
}

void correctGeometricError(inout vec3 positionECEF, inout vec3 normalECEF) {
  // TODO: The error is pronounced at the edge of the ellipsoid due to the
  // large difference between the sphere position and the unprojected position
  // at the current fragment. Calculating the sphere position from the fragment
  // UV may resolve this.

  // Correct way is slerp, but this will be small-angle interpolation anyways.
  vec3 sphereNormal = normalize(positionECEF / vEllipsoidRadiiSquared);
  vec3 spherePosition = ATMOSPHERE.bottom_radius * sphereNormal;
  normalECEF = mix(normalECEF, sphereNormal, geometricErrorCorrectionAmount);
  positionECEF = mix(positionECEF, spherePosition, geometricErrorCorrectionAmount);
}

#if defined(SUN_LIGHT) || defined(SKY_LIGHT)

vec3 getSunSkyIrradiance(
  const vec3 positionECEF,
  const vec3 normal,
  const vec3 inputColor,
  const float sunTransmittance
) {
  // Assume lambertian BRDF. If both SUN_LIGHT and SKY_LIGHT are not defined,
  // regard the inputColor as radiance at the texel.
  vec3 diffuse = inputColor * albedoScale * RECIPROCAL_PI;
  vec3 skyIrradiance;
  vec3 sunIrradiance = GetSunAndSkyIrradiance(positionECEF, normal, sunDirection, skyIrradiance);

  #ifdef HAS_SHADOW
  sunIrradiance *= sunTransmittance;
  #endif // HAS_SHADOW

  #if defined(SUN_LIGHT) && defined(SKY_LIGHT)
  return diffuse * (sunIrradiance + skyIrradiance);
  #elif defined(SUN_LIGHT)
  return diffuse * sunIrradiance;
  #elif defined(SKY_LIGHT)
  return diffuse * skyIrradiance;
  #endif // defined(SUN_LIGHT) && defined(SKY_LIGHT)
}

#endif // defined(SUN_LIGHT) || defined(SKY_LIGHT)

#if defined(TRANSMITTANCE) || defined(INSCATTER)

void applyTransmittanceInscatter(const vec3 positionECEF, float shadowLength, inout vec3 radiance) {
  vec3 transmittance;
  vec3 inscatter = GetSkyRadianceToPoint(
    vCameraPosition,
    positionECEF,
    shadowLength,
    sunDirection,
    transmittance
  );
  #ifdef TRANSMITTANCE
  radiance = radiance * transmittance;
  #endif // TRANSMITTANCE
  #ifdef INSCATTER
  radiance = radiance + inscatter;
  #endif // INSCATTER
}

#endif // defined(TRANSMITTANCE) || defined(INSCATTER)

#ifdef HAS_SHADOW

float getSTBN() {
  ivec3 size = textureSize(stbnTexture, 0);
  vec3 scale = 1.0 / vec3(size);
  return texture(stbnTexture, vec3(gl_FragCoord.xy, float(frame % size.z)) * scale).r;
}

vec2 getShadowUv(const vec3 worldPosition, const int cascadeIndex) {
  vec4 clip = shadowMatrices[cascadeIndex] * vec4(worldPosition, 1.0);
  clip /= clip.w;
  return clip.xy * 0.5 + 0.5;
}

float getDistanceToShadowTop(const vec3 positionECEF) {
  // Distance to the top of the shadows along the sun direction, which matches
  // the ray origin of BSM.
  return raySphereSecondIntersection(
    positionECEF / METER_TO_LENGTH_UNIT, // TODO: Make units consistent
    sunDirection,
    vec3(0.0),
    bottomRadius + shadowTopHeight
  );
}

float readShadowOpticalDepth(const vec2 uv, const float distanceToTop, const int cascadeIndex) {
  // r: frontDepth, g: meanExtinction, b: maxOpticalDepth, a: maxOpticalDepthTail
  vec4 shadow = texture(shadowBuffer, vec3(uv, float(cascadeIndex)));
  // Omit adding maxOpticalDepthTail to avoid pronounced aliasing. Ground
  // shadow will be attenuated by inscatter anyways.
  return min(shadow.b, shadow.g * max(0.0, distanceToTop - shadow.r));
}

float sampleShadowOpticalDepthPCF(
  const vec3 worldPosition,
  const float distanceToTop,
  const float radius,
  const int cascadeIndex
) {
  vec2 uv = getShadowUv(worldPosition, cascadeIndex);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return 0.0;
  }

  vec2 texelSize = vec2(1.0) / vec2(textureSize(shadowBuffer, 0).xy);
  float sum = 0.0;
  vec2 offset;
  #pragma unroll_loop_start
  for (int i = 0; i < 16; ++i) {
    #if UNROLLED_LOOP_INDEX < SHADOW_SAMPLE_COUNT
    offset = vogelDisk(
      UNROLLED_LOOP_INDEX,
      SHADOW_SAMPLE_COUNT,
      interleavedGradientNoise(gl_FragCoord.xy) * PI2
    );
    sum += readShadowOpticalDepth(uv + offset * radius * texelSize, distanceToTop, cascadeIndex);
    #endif // UNROLLED_LOOP_INDEX < SHADOW_SAMPLE_COUNT
  }
  #pragma unroll_loop_end
  return sum / float(SHADOW_SAMPLE_COUNT);
}

float sampleShadowOpticalDepth(
  const vec3 worldPosition,
  const vec3 positionECEF,
  const float radius,
  const float jitter
) {
  float distanceToTop = getDistanceToShadowTop(positionECEF);
  if (distanceToTop <= 0.0) {
    return 0.0;
  }
  int cascadeIndex = getFadedCascadeIndex(
    viewMatrix,
    worldPosition,
    shadowIntervals,
    cameraNear,
    shadowFar,
    jitter
  );
  return cascadeIndex >= 0
    ? sampleShadowOpticalDepthPCF(worldPosition, distanceToTop, radius, cascadeIndex)
    : 0.0;
}

float getShadowRadius(const vec3 worldPosition) {
  vec4 clip = shadowMatrices[0] * vec4(worldPosition, 1.0);
  clip /= clip.w;

  // Offset by 1px in each direction in shadow's clip coordinates.
  vec2 shadowSize = vec2(textureSize(shadowBuffer, 0));
  vec3 offset = vec3(2.0 / shadowSize, 0.0);
  vec4 clipX = clip + offset.xzzz;
  vec4 clipY = clip + offset.zyzz;

  // Convert back to world space.
  vec4 worldX = inverseShadowMatrices[0] * clipX;
  vec4 worldY = inverseShadowMatrices[0] * clipY;

  // Project into the main camera's clip space.
  mat4 viewProjectionMatrix = projectionMatrix * viewMatrix;
  vec4 projected = viewProjectionMatrix * vec4(worldPosition, 1.0);
  vec4 projectedX = viewProjectionMatrix * worldX;
  vec4 projectedY = viewProjectionMatrix * worldY;
  projected /= projected.w;
  projectedX /= projectedX.w;
  projectedY /= projectedY.w;

  // Take the mean of pixel sizes.
  vec2 center = (projected.xy * 0.5 + 0.5) * resolution;
  vec2 offsetX = (projectedX.xy * 0.5 + 0.5) * resolution;
  vec2 offsetY = (projectedY.xy * 0.5 + 0.5) * resolution;
  float size = max(length(offsetX - center), length(offsetY - center));

  return remapClamped(size, 10.0, 50.0, 0.0, shadowRadius);
}

#endif // HAS_SHADOW

void mainImage(const vec4 inputColor, const vec2 uv, out vec4 outputColor) {
  #if defined(HAS_LIGHTING_MASK) && defined(DEBUG_SHOW_LIGHTING_MASK)
  outputColor.rgb = vec3(texture(lightingMaskBuffer, uv).LIGHTING_MASK_CHANNEL_);
  outputColor.a = 1.0;
  return;
  #endif // defined(HAS_LIGHTING_MASK) && defined(DEBUG_SHOW_LIGHTING_MASK)

  float shadowLength = 0.0;
  #ifdef HAS_SHADOW_LENGTH
  shadowLength = texture(shadowLengthBuffer, uv).r;
  #endif // HAS_SHADOW_LENGTH

  #ifdef HAS_OVERLAY
  vec4 overlay = texture(overlayBuffer, uv);
  if (overlay.a == 1.0) {
    outputColor = overlay;
    return;
  }
  #endif // HAS_OVERLAY

  vec3 rayDirection = normalize(vRayDirection);
  vec3 dRDdx = dFdx(rayDirection);
  vec3 dRDdy = dFdy(rayDirection);
  float fragmentAngle = length(dRDdx + dRDdy) / length(rayDirection);

  float depth = readDepthValue(depthBuffer, uv);
  if (depth >= 1.0 - 1e-8) {
    #ifdef SKY
    outputColor.rgb = getSkyRadiance(
      vCameraPosition,
      rayDirection,
      shadowLength,
      sunDirection,
      moonDirection,
      moonAngularRadius,
      lunarRadianceScale,
      fragmentAngle
    );
    outputColor.a = 1.0;
    #else // SKY
    outputColor = inputColor;
    #endif // SKY

    #ifdef HAS_OVERLAY
    outputColor.rgb = outputColor.rgb * (1.0 - overlay.a) + overlay.rgb;
    #endif // HAS_OVERLAY
    return;
  }
  depth = reverseLogDepth(depth, cameraNear, cameraFar);

  // Reconstruct position and normal in world space.
  vec3 viewPosition = screenToView(
    uv,
    depth,
    getViewZ(depth),
    projectionMatrix,
    inverseProjectionMatrix
  );
  vec3 worldPosition = (inverseViewMatrix * vec4(viewPosition, 1.0)).xyz;
  vec3 positionECEF = (worldToECEFMatrix * vec4(worldPosition, 1.0)).xyz;
  positionECEF = positionECEF * METER_TO_LENGTH_UNIT + vGeometryAltitudeCorrection;

  vec3 viewNormal;
  bool degenerateNormal = false;
  #ifdef RECONSTRUCT_NORMAL
  vec3 dVPdx = dFdx(viewPosition);
  vec3 dVPdy = dFdy(viewPosition);
  viewNormal = normalize(cross(dVPdx, dVPdy));
  #elif defined(HAS_NORMALS)
  viewNormal = readNormal(uv, degenerateNormal);
  #endif // defined(HAS_NORMALS)

  #if defined(RECONSTRUCT_NORMAL) || defined(HAS_NORMALS)
  vec3 worldNormal = (inverseViewMatrix * vec4(viewNormal, 0.0)).xyz;
  vec3 normalECEF = (worldToECEFMatrix * vec4(worldNormal, 0.0)).xyz;
  #else // defined(RECONSTRUCT_NORMAL) || defined(HAS_NORMALS)
  vec3 normalECEF = normalize(positionECEF);
  #endif // defined(RECONSTRUCT_NORMAL) || defined(HAS_NORMALS)

  #ifdef CORRECT_GEOMETRIC_ERROR
  correctGeometricError(positionECEF, normalECEF);
  #endif // CORRECT_GEOMETRIC_ERROR

  #ifdef HAS_SHADOW
  float stbn = getSTBN();
  float radius = getShadowRadius(worldPosition);
  float opticalDepth = sampleShadowOpticalDepth(worldPosition, positionECEF, radius, stbn);
  float sunTransmittance = exp(-opticalDepth);
  #else // HAS_SHADOW
  float sunTransmittance = 1.0;
  #endif // HAS_SHADOW

  vec3 radiance;
  #if defined(SUN_LIGHT) || defined(SKY_LIGHT)
  // WORKAROUND: When both post-process lighting and sky options are enabled,
  // stars have degenerate normals. We use this to disable irradiance, which is
  // irrelevant for them.
  if (!degenerateNormal) {
    radiance = getSunSkyIrradiance(positionECEF, normalECEF, inputColor.rgb, sunTransmittance);
  } else {
    radiance = inputColor.rgb;
  }
  #ifdef HAS_LIGHTING_MASK
  float lightingMask = texture(lightingMaskBuffer, uv).LIGHTING_MASK_CHANNEL_;
  radiance = mix(inputColor.rgb, radiance, lightingMask);
  #endif // HAS_LIGHTING_MASK
  #else // defined(SUN_LIGHT) || defined(SKY_LIGHT)
  radiance = inputColor.rgb;
  #endif // defined(SUN_LIGHT) || defined(SKY_LIGHT)

  #if defined(TRANSMITTANCE) || defined(INSCATTER)
  applyTransmittanceInscatter(positionECEF, shadowLength, radiance);
  #endif // defined(TRANSMITTANCE) || defined(INSCATTER)

  outputColor = vec4(radiance, inputColor.a);

  #ifdef HAS_OVERLAY
  outputColor.rgb = outputColor.rgb * (1.0 - overlay.a) + overlay.rgb;
  #endif // HAS_OVERLAY
}
`,O=`uniform mat4 inverseViewMatrix;
uniform mat4 inverseProjectionMatrix;
uniform vec3 cameraPosition;
uniform mat4 worldToECEFMatrix;
uniform vec3 altitudeCorrection;
uniform float geometricErrorCorrectionAmount;
uniform vec3 ellipsoidRadii;

varying vec3 vCameraPosition;
varying vec3 vRayDirection;
varying vec3 vGeometryAltitudeCorrection;
varying vec3 vEllipsoidRadiiSquared;

void getCameraRay(out vec3 origin, out vec3 direction) {
  bool isPerspective = inverseProjectionMatrix[2][3] != 0.0; // 4th entry in the 3rd column

  if (isPerspective) {
    // Calculate the camera ray for a perspective camera.
    vec4 viewPosition = inverseProjectionMatrix * vec4(position, 1.0);
    vec4 worldDirection = inverseViewMatrix * vec4(viewPosition.xyz, 0.0);
    origin = cameraPosition;
    direction = worldDirection.xyz;
  } else {
    // Unprojected points to calculate direction.
    vec4 nearPoint = inverseProjectionMatrix * vec4(position.xy, -1.0, 1.0);
    vec4 farPoint = inverseProjectionMatrix * vec4(position.xy, -0.9, 1.0);
    nearPoint /= nearPoint.w;
    farPoint /= farPoint.w;

    // Calculate world values.
    vec4 worldDirection = inverseViewMatrix * vec4(farPoint.xyz - nearPoint.xyz, 0.0);
    vec4 worldOrigin = inverseViewMatrix * nearPoint;

    // Outputs
    direction = worldDirection.xyz;
    origin = worldOrigin.xyz;
  }
}

void mainSupport() {
  vec3 direction, origin;
  getCameraRay(origin, direction);

  vec3 cameraPositionECEF = (worldToECEFMatrix * vec4(origin, 1.0)).xyz;
  vCameraPosition = (cameraPositionECEF + altitudeCorrection) * METER_TO_LENGTH_UNIT;
  vRayDirection = (worldToECEFMatrix * vec4(direction, 0.0)).xyz;

  vGeometryAltitudeCorrection = altitudeCorrection * METER_TO_LENGTH_UNIT;
  // Gradually turn off the altitude correction on geometries as the geometric
  // error correction takes effect, because that on the ideal sphere will be
  // over corrected.
  // See: https://github.com/takram-design-engineering/three-geospatial/pull/23#issuecomment-2542914656
  #ifdef CORRECT_GEOMETRIC_ERROR
  vGeometryAltitudeCorrection *= 1.0 - geometricErrorCorrectionAmount;
  #endif // CORRECT_GEOMETRIC_ERROR

  vec3 radii = ellipsoidRadii * METER_TO_LENGTH_UNIT;
  vEllipsoidRadiiSquared = radii * radii;
}
`,P=`vec3 getLunarRadiance(const float moonAngularRadius) {
  // Not a physical number but the order of 10^-6 relative to the sun may fit.
  vec3 radiance =
    ATMOSPHERE.solar_irradiance *
    0.000002 /
    (PI * moonAngularRadius * moonAngularRadius) *
    SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
  return radiance;
}

float intersectSphere(const vec3 ray, const vec3 point, const float radius) {
  vec3 P = -point;
  float PoR = dot(P, ray);
  float D = dot(P, P) - radius * radius;
  return -PoR - sqrt(PoR * PoR - D);
}

float orenNayarDiffuse(const vec3 L, const vec3 V, const vec3 N) {
  float NoL = dot(N, L);
  float NoV = dot(N, V);
  float s = dot(L, V) - NoL * NoV;
  float t = mix(1.0, max(NoL, NoV), step(0.0, s));
  return max(0.0, NoL) * (0.62406015 + 0.41284404 * s / t);
}

vec3 getSkyRadiance(
  const vec3 cameraPosition,
  const vec3 rayDirection,
  const float shadowLength,
  const vec3 sunDirection,
  const vec3 moonDirection,
  const float moonAngularRadius,
  const float lunarRadianceScale,
  const float fragmentAngle
) {
  vec3 transmittance;
  vec3 radiance = GetSkyRadiance(
    cameraPosition,
    rayDirection,
    shadowLength,
    sunDirection,
    transmittance
  );

  // Rendering celestial objects without perspective doesn't make sense.
  #ifdef PERSPECTIVE_CAMERA

  #ifdef SUN
  float viewDotSun = dot(rayDirection, sunDirection);
  if (viewDotSun > cosSunAngularRadius) {
    float angle = acos(clamp(viewDotSun, -1.0, 1.0));
    float antialias = smoothstep(
      ATMOSPHERE.sun_angular_radius,
      ATMOSPHERE.sun_angular_radius - fragmentAngle,
      angle
    );
    radiance += transmittance * GetSolarRadiance() * antialias;
  }
  #endif // SUN

  #ifdef MOON
  float intersection = intersectSphere(rayDirection, moonDirection, moonAngularRadius);
  if (intersection > 0.0) {
    vec3 normal = normalize(moonDirection - rayDirection * intersection);
    float diffuse = orenNayarDiffuse(-sunDirection, rayDirection, normal);
    float viewDotMoon = dot(rayDirection, moonDirection);
    float angle = acos(clamp(viewDotMoon, -1.0, 1.0));
    float antialias = smoothstep(moonAngularRadius, moonAngularRadius - fragmentAngle, angle);
    radiance +=
      transmittance *
      getLunarRadiance(moonAngularRadius) *
      lunarRadianceScale *
      diffuse *
      antialias;
  }
  #endif // MOON

  #endif // PERSPECTIVE_CAMERA

  return radiance;
}
`;var Q=Object.defineProperty,R=(a,b,c,d)=>{for(var e,f=void 0,g=a.length-1;g>=0;g--)(e=a[g])&&(f=e(b,c,f)||f);return f&&Q(b,c,f),f};let S=new o.cE,T=new o.cE,U=new r.f,V={blendFunction:n.d.NORMAL,octEncodedNormal:!1,reconstructNormal:!1,ellipsoid:q.f.WGS84,correctAltitude:!0,correctGeometricError:!0,sunLight:!1,skyLight:!1,transmittance:!0,inscatter:!0,albedoScale:1,sky:!1,sun:!0,moon:!0,moonAngularRadius:.0045,lunarRadianceScale:1,ground:!0};class W extends n.y{constructor(a=new o.VT,b,c=M.DEFAULT){let{blendFunction:d,normalBuffer:e=null,octEncodedNormal:f,reconstructNormal:g,irradianceTexture:h=null,scatteringTexture:i=null,transmittanceTexture:j=null,singleMieScatteringTexture:k=null,higherOrderScatteringTexture:l=null,ellipsoid:m,correctAltitude:q,correctGeometricError:r,sunDirection:u,sunLight:A,skyLight:C,transmittance:D,inscatter:E,albedoScale:I,sky:J,sun:K,moon:L,moonDirection:Q,moonAngularRadius:R,lunarRadianceScale:S,ground:T}={...V,...b};super("AerialPerspectiveEffect",(0,p.Q)((0,p.Z)(N,{core:{depth:t,packing:x,math:w,transform:z,raySphereIntersection:y,cascadedShadowMaps:s,interleavedGradientNoise:v,vogelDisk:B},bruneton:{common:F,definitions:G,runtime:H},sky:P})),{blendFunction:d,vertexShader:O,attributes:n.e.DEPTH,uniforms:new Map(Object.entries({normalBuffer:new o.MY(e),projectionMatrix:new o.MY(new o.nd),viewMatrix:new o.MY(new o.nd),inverseProjectionMatrix:new o.MY(new o.nd),inverseViewMatrix:new o.MY(new o.nd),cameraPosition:new o.MY(new o.cE),bottomRadius:new o.MY(c.bottomRadius),ellipsoidRadii:new o.MY(new o.cE),worldToECEFMatrix:new o.MY(new o.nd),altitudeCorrection:new o.MY(new o.cE),geometricErrorCorrectionAmount:new o.MY(0),sunDirection:new o.MY(u?.clone()??new o.cE),cosSunAngularRadius:new o.MY(c.sunAngularRadius),albedoScale:new o.MY(I),moonDirection:new o.MY(Q?.clone()??new o.cE),moonAngularRadius:new o.MY(R),lunarRadianceScale:new o.MY(S),overlayBuffer:new o.MY(null),shadowBuffer:new o.MY(null),shadowMapSize:new o.MY(new o.wq),shadowIntervals:new o.MY([]),shadowMatrices:new o.MY([]),inverseShadowMatrices:new o.MY([]),shadowFar:new o.MY(0),shadowTopHeight:new o.MY(0),shadowRadius:new o.MY(3),stbnTexture:new o.MY(null),frame:new o.MY(0),shadowLengthBuffer:new o.MY(null),lightingMaskBuffer:new o.MY(null),ATMOSPHERE:c.toUniform(),SUN_SPECTRAL_RADIANCE_TO_LUMINANCE:new o.MY(c.sunRadianceToRelativeLuminance),SKY_SPECTRAL_RADIANCE_TO_LUMINANCE:new o.MY(c.skyRadianceToRelativeLuminance),irradiance_texture:new o.MY(h),scattering_texture:new o.MY(i),transmittance_texture:new o.MY(j),single_mie_scattering_texture:new o.MY(null),higher_order_scattering_texture:new o.MY(null)})),defines:new Map([["TRANSMITTANCE_TEXTURE_WIDTH","256"],["TRANSMITTANCE_TEXTURE_HEIGHT","64"],["SCATTERING_TEXTURE_R_SIZE","32"],["SCATTERING_TEXTURE_MU_SIZE","128"],["SCATTERING_TEXTURE_MU_S_SIZE","32"],["SCATTERING_TEXTURE_NU_SIZE","8"],["IRRADIANCE_TEXTURE_WIDTH","64"],["IRRADIANCE_TEXTURE_HEIGHT","16"],["METER_TO_LENGTH_UNIT","0.0010000"]])}),this.camera=a,this.atmosphere=c,this.overlay=null,this.shadow=null,this.shadowLength=null,this.lightingMask=null,this.hasNormals=!1,this.combinedScatteringTextures=!1,this.hasHigherOrderScatteringTexture=!1,this.shadowSampleCount=8,this.octEncodedNormal=f,this.reconstructNormal=g,this.singleMieScatteringTexture=k,this.higherOrderScatteringTexture=l,this.ellipsoid=m,this.correctAltitude=q,this.correctGeometricError=r,this.sunLight=A,this.skyLight=C,this.transmittance=D,this.inscatter=E,this.sky=J,this.sun=K,this.moon=L,this.ground=T}get mainCamera(){return this.camera}set mainCamera(a){this.camera=a}copyCameraSettings(a){let{projectionMatrix:b,matrixWorldInverse:c,projectionMatrixInverse:d,matrixWorld:e}=a,f=this.uniforms;f.get("projectionMatrix").value.copy(b),f.get("viewMatrix").value.copy(c),f.get("inverseProjectionMatrix").value.copy(d),f.get("inverseViewMatrix").value.copy(e);let g=a.getWorldPosition(f.get("cameraPosition").value),h=f.get("worldToECEFMatrix").value,i=S.copy(g).applyMatrix4(h);try{let a=U.setFromECEF(i).height,c=T.set(0,this.ellipsoid.maximumRadius,-Math.max(0,a)).applyMatrix4(b);f.get("geometricErrorCorrectionAmount").value=(0,p.u)((0,p.r)(c.y,41.5,13.8,0,1))}catch{return}let j=f.get("altitudeCorrection");this.correctAltitude?D(i,this.atmosphere.bottomRadius,this.ellipsoid,j.value):j.value.setScalar(0)}updateOverlay(){let a=!1,{uniforms:b,defines:c,overlay:d}=this,e=c.has("HAS_OVERLAY"),f=null!=d;return f!==e&&(f?c.set("HAS_OVERLAY","1"):(c.delete("HAS_OVERLAY"),b.get("overlayBuffer").value=null),a=!0),f&&(b.get("overlayBuffer").value=d.map),a}updateShadow(){let a=!1,{uniforms:b,defines:c,shadow:d}=this,e=c.has("HAS_SHADOW"),f=null!=d;return f!==e&&(f?c.set("HAS_SHADOW","1"):(c.delete("HAS_SHADOW"),b.get("shadowBuffer").value=null),a=!0),f&&(c.get("SHADOW_CASCADE_COUNT")!==`${d.cascadeCount}`&&(c.set("SHADOW_CASCADE_COUNT",d.cascadeCount.toFixed(0)),a=!0),b.get("shadowBuffer").value=d.map,b.get("shadowMapSize").value=d.mapSize,b.get("shadowIntervals").value=d.intervals,b.get("shadowMatrices").value=d.matrices,b.get("inverseShadowMatrices").value=d.inverseMatrices,b.get("shadowFar").value=d.far,b.get("shadowTopHeight").value=d.topHeight),a}updateShadowLength(){let a=!1,{uniforms:b,defines:c,shadowLength:d}=this,e=c.has("HAS_SHADOW_LENGTH"),f=null!=d;return f!==e&&(f?c.set("HAS_SHADOW_LENGTH","1"):(c.delete("HAS_SHADOW_LENGTH"),b.get("shadowLengthBuffer").value=null),a=!0),f&&(b.get("shadowLengthBuffer").value=d.map),a}updateLightingMask(){let a=!1,{uniforms:b,defines:c,lightingMask:d}=this,e=c.has("HAS_LIGHTING_MASK"),f=null!=d;if(f!==e&&(f?c.set("HAS_LIGHTING_MASK","1"):(c.delete("HAS_LIGHTING_MASK"),b.get("lightingMaskBuffer").value=null),a=!0),f){b.get("lightingMaskBuffer").value=d.map;let e=c.get("LIGHTING_MASK_CHANNEL"),f=d.channel;f!==e&&(/^[rgba]$/.test(f)?(c.set("LIGHTING_MASK_CHANNEL",f),a=!0):console.error(`Expression validation failed: ${f}`))}return a}update(a,b,c){this.copyCameraSettings(this.camera);let d=!1;d||=this.updateOverlay(),d||=this.updateShadow(),d||=this.updateShadowLength(),(d||=this.updateLightingMask())&&this.setChanged(),++this.uniforms.get("frame").value}get normalBuffer(){return this.uniforms.get("normalBuffer").value}set normalBuffer(a){this.uniforms.get("normalBuffer").value=a,this.hasNormals=null!=a}get irradianceTexture(){return this.uniforms.get("irradiance_texture").value}set irradianceTexture(a){this.uniforms.get("irradiance_texture").value=a}get scatteringTexture(){return this.uniforms.get("scattering_texture").value}set scatteringTexture(a){this.uniforms.get("scattering_texture").value=a}get transmittanceTexture(){return this.uniforms.get("transmittance_texture").value}set transmittanceTexture(a){this.uniforms.get("transmittance_texture").value=a}get singleMieScatteringTexture(){return this.uniforms.get("single_mie_scattering_texture").value}set singleMieScatteringTexture(a){this.uniforms.get("single_mie_scattering_texture").value=a,this.combinedScatteringTextures=null==a}get higherOrderScatteringTexture(){return this.uniforms.get("higher_order_scattering_texture").value}set higherOrderScatteringTexture(a){this.uniforms.get("higher_order_scattering_texture").value=a,this.hasHigherOrderScatteringTexture=null!=a}get ellipsoid(){return this._ellipsoid}set ellipsoid(a){this._ellipsoid=a,this.uniforms.get("ellipsoidRadii").value.copy(a.radii)}get worldToECEFMatrix(){return this.uniforms.get("worldToECEFMatrix").value}get sunDirection(){return this.uniforms.get("sunDirection").value}get sunAngularRadius(){return this.uniforms.get("ATMOSPHERE").value.sun_angular_radius}set sunAngularRadius(a){this.uniforms.get("ATMOSPHERE").value.sun_angular_radius=a,this.uniforms.get("cosSunAngularRadius").value=Math.cos(a)}get albedoScale(){return this.uniforms.get("albedoScale").value}set albedoScale(a){this.uniforms.get("albedoScale").value=a}get moonDirection(){return this.uniforms.get("moonDirection").value}get moonAngularRadius(){return this.uniforms.get("moonAngularRadius").value}set moonAngularRadius(a){this.uniforms.get("moonAngularRadius").value=a}get lunarRadianceScale(){return this.uniforms.get("lunarRadianceScale").value}set lunarRadianceScale(a){this.uniforms.get("lunarRadianceScale").value=a}get stbnTexture(){return this.uniforms.get("stbnTexture").value}set stbnTexture(a){this.uniforms.get("stbnTexture").value=a}get shadowRadius(){return this.uniforms.get("shadowRadius").value}set shadowRadius(a){this.uniforms.get("shadowRadius").value=a}}R([(0,p.e)("OCT_ENCODED_NORMAL")],W.prototype,"octEncodedNormal"),R([(0,p.e)("RECONSTRUCT_NORMAL")],W.prototype,"reconstructNormal"),R([(0,p.e)("HAS_NORMALS")],W.prototype,"hasNormals"),R([(0,p.e)("COMBINED_SCATTERING_TEXTURES")],W.prototype,"combinedScatteringTextures"),R([(0,p.e)("HAS_HIGHER_ORDER_SCATTERING_TEXTURE")],W.prototype,"hasHigherOrderScatteringTexture"),R([(0,p.e)("CORRECT_GEOMETRIC_ERROR")],W.prototype,"correctGeometricError"),R([(0,p.e)("SUN_LIGHT")],W.prototype,"sunLight"),R([(0,p.e)("SKY_LIGHT")],W.prototype,"skyLight"),R([(0,p.e)("TRANSMITTANCE")],W.prototype,"transmittance"),R([(0,p.e)("INSCATTER")],W.prototype,"inscatter"),R([(0,p.e)("SKY")],W.prototype,"sky"),R([(0,p.e)("SUN")],W.prototype,"sun"),R([(0,p.e)("MOON")],W.prototype,"moon"),R([(0,p.e)("GROUND")],W.prototype,"ground"),R([(0,p.N)("SHADOW_SAMPLE_COUNT",{min:1,max:16})],W.prototype,"shadowSampleCount");var X=Object.defineProperty,Y=(a,b,c,d)=>{for(var e,f=void 0,g=a.length-1;g>=0;g--)(e=a[g])&&(f=e(b,c,f)||f);return f&&X(b,c,f),f};let Z=new o.cE,$={ellipsoid:q.f.WGS84,correctAltitude:!0,renderTargetCount:1};class _ extends o.or{constructor(a,b=M.DEFAULT){let{irradianceTexture:c=null,scatteringTexture:d=null,transmittanceTexture:e=null,singleMieScatteringTexture:f=null,higherOrderScatteringTexture:g=null,ellipsoid:h,correctAltitude:i,sunDirection:j,sunAngularRadius:k,renderTargetCount:l,...m}={...$,...a};super({toneMapped:!1,depthWrite:!1,depthTest:!1,...m,uniforms:{cameraPosition:new o.MY(new o.cE),worldToECEFMatrix:new o.MY(new o.nd),altitudeCorrection:new o.MY(new o.cE),sunDirection:new o.MY(j?.clone()??new o.cE),cosSunAngularRadius:new o.MY(b.sunAngularRadius),ATMOSPHERE:b.toUniform(),SUN_SPECTRAL_RADIANCE_TO_LUMINANCE:new o.MY(b.sunRadianceToRelativeLuminance),SKY_SPECTRAL_RADIANCE_TO_LUMINANCE:new o.MY(b.skyRadianceToRelativeLuminance),irradiance_texture:new o.MY(c),scattering_texture:new o.MY(d),transmittance_texture:new o.MY(e),single_mie_scattering_texture:new o.MY(null),higher_order_scattering_texture:new o.MY(null),...m.uniforms},defines:{PI:`${Math.PI}`,TRANSMITTANCE_TEXTURE_WIDTH:"256",TRANSMITTANCE_TEXTURE_HEIGHT:"64",SCATTERING_TEXTURE_R_SIZE:"32",SCATTERING_TEXTURE_MU_SIZE:"128",SCATTERING_TEXTURE_MU_S_SIZE:"32",SCATTERING_TEXTURE_NU_SIZE:"8",IRRADIANCE_TEXTURE_WIDTH:"64",IRRADIANCE_TEXTURE_HEIGHT:"16",METER_TO_LENGTH_UNIT:"0.0010000",...m.defines}}),this.atmosphere=b,this.combinedScatteringTextures=!1,this.hasHigherOrderScatteringTexture=!1,this.singleMieScatteringTexture=f,this.higherOrderScatteringTexture=g,this.ellipsoid=h,this.correctAltitude=i,null!=k&&(this.sunAngularRadius=k),this.renderTargetCount=l}copyCameraSettings(a){let b=this.uniforms,c=a.getWorldPosition(b.cameraPosition.value),d=Z.copy(c).applyMatrix4(b.worldToECEFMatrix.value),e=b.altitudeCorrection.value;this.correctAltitude?D(d,this.atmosphere.bottomRadius,this.ellipsoid,e):e.setScalar(0)}onBeforeCompile(a,b){a.fragmentShader=function(a,b){let c="",d="";for(let a=1;a<b;++a)c+=`layout(location = ${a}) out float renderTarget${a};
`,d+=`renderTarget${a} = 0.0;
`;return a.replace("#include <mrt_layout>",c).replace("#include <mrt_output>",d)}(a.fragmentShader,this.renderTargetCount)}onBeforeRender(a,b,c,d,e,f){this.copyCameraSettings(c)}get irradianceTexture(){return this.uniforms.irradiance_texture.value}set irradianceTexture(a){this.uniforms.irradiance_texture.value=a}get scatteringTexture(){return this.uniforms.scattering_texture.value}set scatteringTexture(a){this.uniforms.scattering_texture.value=a}get transmittanceTexture(){return this.uniforms.transmittance_texture.value}set transmittanceTexture(a){this.uniforms.transmittance_texture.value=a}get singleMieScatteringTexture(){return this.uniforms.single_mie_scattering_texture.value}set singleMieScatteringTexture(a){this.uniforms.single_mie_scattering_texture.value=a,this.combinedScatteringTextures=null==a}get higherOrderScatteringTexture(){return this.uniforms.higher_order_scattering_texture.value}set higherOrderScatteringTexture(a){this.uniforms.higher_order_scattering_texture.value=a,this.hasHigherOrderScatteringTexture=null!=a}get worldToECEFMatrix(){return this.uniforms.worldToECEFMatrix.value}get sunDirection(){return this.uniforms.sunDirection.value}get sunAngularRadius(){return this.uniforms.ATMOSPHERE.value.sun_angular_radius}set sunAngularRadius(a){this.uniforms.ATMOSPHERE.value.sun_angular_radius=a,this.uniforms.cosSunAngularRadius.value=Math.cos(a)}get renderTargetCount(){return this._renderTargetCount}set renderTargetCount(a){a!==this.renderTargetCount&&(this._renderTargetCount=a,this.needsUpdate=!0)}}Y([(0,p.e)("COMBINED_SCATTERING_TEXTURES")],_.prototype,"combinedScatteringTextures"),Y([(0,p.e)("HAS_HIGHER_ORDER_SCATTERING_TEXTURE")],_.prototype,"hasHigherOrderScatteringTexture");let aa=new Date("2000-01-01T12:00:00Z"),ab=2*Math.PI,ac=180/Math.PI*3600;function ad(a){if(!Number.isFinite(a))throw console.trace(),`Value is not a finite number: ${a}`;return a}function ae(a){return a-Math.floor(a)}(c=h||(h={})).Sun="Sun",c.Moon="Moon",c.Mercury="Mercury",c.Venus="Venus",c.Earth="Earth",c.Mars="Mars",c.Jupiter="Jupiter",c.Saturn="Saturn",c.Uranus="Uranus",c.Neptune="Neptune",c.Pluto="Pluto",c.SSB="SSB",c.EMB="EMB",c.Star1="Star1",c.Star2="Star2",c.Star3="Star3",c.Star4="Star4",c.Star5="Star5",c.Star6="Star6",c.Star7="Star7",c.Star8="Star8";let af=[h.Star1,h.Star2,h.Star3,h.Star4,h.Star5,h.Star6,h.Star7,h.Star8],ag=[{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0}];function ah(a){let b,c=(b=af.indexOf(a))>=0?ag[b]:null;return c&&c.dist>0?c:null}(d=i||(i={}))[d.From2000=0]="From2000",d[d.Into2000=1]="Into2000";let ai={Mercury:[[[[4.40250710144,0,0],[.40989414977,1.48302034195,26087.9031415742],[.050462942,4.47785489551,52175.8062831484],[.00855346844,1.16520322459,78263.70942472259],[.00165590362,4.11969163423,104351.61256629678],[34561897e-11,.77930768443,130439.51570787099],[7583476e-11,3.71348404924,156527.41884944518]],[[26087.90313685529,0,0],[.01131199811,6.21874197797,26087.9031415742],[.00292242298,3.04449355541,52175.8062831484],[75775081e-11,6.08568821653,78263.70942472259],[19676525e-11,2.80965111777,104351.61256629678]]],[[[.11737528961,1.98357498767,26087.9031415742],[.02388076996,5.03738959686,52175.8062831484],[.01222839532,3.14159265359,0],[.0054325181,1.79644363964,78263.70942472259],[.0012977877,4.83232503958,104351.61256629678],[31866927e-11,1.58088495658,130439.51570787099],[7963301e-11,4.60972126127,156527.41884944518]],[[.00274646065,3.95008450011,26087.9031415742],[99737713e-11,3.14159265359,0]]],[[[.39528271651,0,0],[.07834131818,6.19233722598,26087.9031415742],[.00795525558,2.95989690104,52175.8062831484],[.00121281764,6.01064153797,78263.70942472259],[21921969e-11,2.77820093972,104351.61256629678],[4354065e-11,5.82894543774,130439.51570787099]],[[.0021734774,4.65617158665,26087.9031415742],[44141826e-11,1.42385544001,52175.8062831484]]]],Venus:[[[[3.17614666774,0,0],[.01353968419,5.59313319619,10213.285546211],[89891645e-11,5.30650047764,20426.571092422],[5477194e-11,4.41630661466,7860.4193924392],[3455741e-11,2.6996444782,11790.6290886588],[2372061e-11,2.99377542079,3930.2096962196],[1317168e-11,5.18668228402,26.2983197998],[1664146e-11,4.25018630147,1577.3435424478],[1438387e-11,4.15745084182,9683.5945811164],[1200521e-11,6.15357116043,30639.856638633]],[[10213.28554621638,0,0],[95617813e-11,2.4640651111,10213.285546211],[7787201e-11,.6247848222,20426.571092422]]],[[[.05923638472,.26702775812,10213.285546211],[40107978e-11,1.14737178112,20426.571092422],[32814918e-11,3.14159265359,0]],[[.00287821243,1.88964962838,10213.285546211]]],[[[.72334820891,0,0],[.00489824182,4.02151831717,10213.285546211],[1658058e-11,4.90206728031,20426.571092422],[1378043e-11,1.12846591367,11790.6290886588],[1632096e-11,2.84548795207,7860.4193924392],[498395e-11,2.58682193892,9683.5945811164],[221985e-11,2.01346696541,19367.1891622328],[237454e-11,2.55136053886,15720.8387848784]],[[34551041e-11,.89198706276,10213.285546211]]]],Earth:[[[[1.75347045673,0,0],[.03341656453,4.66925680415,6283.0758499914],[34894275e-11,4.62610242189,12566.1516999828],[3417572e-11,2.82886579754,3.523118349],[3497056e-11,2.74411783405,5753.3848848968],[3135899e-11,3.62767041756,77713.7714681205],[2676218e-11,4.41808345438,7860.4193924392],[2342691e-11,6.13516214446,3930.2096962196],[1273165e-11,2.03709657878,529.6909650946],[1324294e-11,.74246341673,11506.7697697936],[901854e-11,2.04505446477,26.2983197998],[1199167e-11,1.10962946234,1577.3435424478],[857223e-11,3.50849152283,398.1490034082],[779786e-11,1.17882681962,5223.6939198022],[99025e-10,5.23268072088,5884.9268465832],[753141e-11,2.53339052847,5507.5532386674],[505267e-11,4.58292599973,18849.2275499742],[492392e-11,4.20505711826,775.522611324],[356672e-11,2.91954114478,.0673103028],[284125e-11,1.89869240932,796.2980068164],[242879e-11,.34481445893,5486.777843175],[317087e-11,5.84901948512,11790.6290886588],[271112e-11,.31486255375,10977.078804699],[206217e-11,4.80646631478,2544.3144198834],[205478e-11,1.86953770281,5573.1428014331],[202318e-11,2.45767790232,6069.7767545534],[126225e-11,1.08295459501,20.7753954924],[155516e-11,.83306084617,213.299095438]],[[6283.0758499914,0,0],[.00206058863,2.67823455808,6283.0758499914],[4303419e-11,2.63512233481,12566.1516999828]],[[8721859e-11,1.07253635559,6283.0758499914]]],[[],[[.00227777722,3.4137662053,6283.0758499914],[3805678e-11,3.37063423795,12566.1516999828]]],[[[1.00013988784,0,0],[.01670699632,3.09846350258,6283.0758499914],[13956024e-11,3.05524609456,12566.1516999828],[308372e-10,5.19846674381,77713.7714681205],[1628463e-11,1.17387558054,5753.3848848968],[1575572e-11,2.84685214877,7860.4193924392],[924799e-11,5.45292236722,11506.7697697936],[542439e-11,4.56409151453,3930.2096962196],[47211e-10,3.66100022149,5884.9268465832],[85831e-11,1.27079125277,161000.6857376741],[57056e-11,2.01374292245,83996.84731811189],[55736e-11,5.2415979917,71430.69561812909],[174844e-11,3.01193636733,18849.2275499742],[243181e-11,4.2734953079,11790.6290886588]],[[.00103018607,1.10748968172,6283.0758499914],[1721238e-11,1.06442300386,12566.1516999828]],[[4359385e-11,5.78455133808,6283.0758499914]]]],Mars:[[[[6.20347711581,0,0],[.18656368093,5.0503710027,3340.6124266998],[.01108216816,5.40099836344,6681.2248533996],[91798406e-11,5.75478744667,10021.8372800994],[27744987e-11,5.97049513147,3.523118349],[10610235e-11,2.93958560338,2281.2304965106],[12315897e-11,.84956094002,2810.9214616052],[8926784e-11,4.15697846427,.0172536522],[8715691e-11,6.11005153139,13362.4497067992],[6797556e-11,.36462229657,398.1490034082],[7774872e-11,3.33968761376,5621.8429232104],[3575078e-11,1.6618650571,2544.3144198834],[4161108e-11,.22814971327,2942.4634232916],[3075252e-11,.85696614132,191.4482661116],[2628117e-11,.64806124465,3337.0893083508],[2937546e-11,6.07893711402,.0673103028],[2389414e-11,5.03896442664,796.2980068164],[2579844e-11,.02996736156,3344.1355450488],[1528141e-11,1.14979301996,6151.533888305],[1798806e-11,.65634057445,529.6909650946],[1264357e-11,3.62275122593,5092.1519581158],[1286228e-11,3.06796065034,2146.1654164752],[1546404e-11,2.91579701718,1751.539531416],[1024902e-11,3.69334099279,8962.4553499102],[891566e-11,.18293837498,16703.062133499],[858759e-11,2.4009381194,2914.0142358238],[832715e-11,2.46418619474,3340.5951730476],[83272e-10,4.49495782139,3340.629680352],[712902e-11,3.66335473479,1059.3819301892],[748723e-11,3.82248614017,155.4203994342],[723861e-11,.67497311481,3738.761430108],[635548e-11,2.92182225127,8432.7643848156],[655162e-11,.48864064125,3127.3133312618],[550474e-11,3.81001042328,.9803210682],[55275e-10,4.47479317037,1748.016413067],[425966e-11,.55364317304,6283.0758499914],[415131e-11,.49662285038,213.299095438],[472167e-11,3.62547124025,1194.4470102246],[306551e-11,.38052848348,6684.7479717486],[312141e-11,.99853944405,6677.7017350506],[293198e-11,4.22131299634,20.7753954924],[302375e-11,4.48618007156,3532.0606928114],[274027e-11,.54222167059,3340.545116397],[281079e-11,5.88163521788,1349.8674096588],[231183e-11,1.28242156993,3870.3033917944],[283602e-11,5.7688543494,3149.1641605882],[236117e-11,5.75503217933,3333.498879699],[274033e-11,.13372524985,3340.6797370026],[299395e-11,2.78323740866,6254.6266625236]],[[3340.61242700512,0,0],[.01457554523,3.60433733236,3340.6124266998],[.00168414711,3.92318567804,6681.2248533996],[20622975e-11,4.26108844583,10021.8372800994],[3452392e-11,4.7321039319,3.523118349],[2586332e-11,4.60670058555,13362.4497067992],[841535e-11,4.45864030426,2281.2304965106]],[[58152577e-11,2.04961712429,3340.6124266998],[13459579e-11,2.45738706163,6681.2248533996]]],[[[.03197134986,3.76832042431,3340.6124266998],[.00298033234,4.10616996305,6681.2248533996],[.00289104742,0,0],[31365539e-11,4.4465105309,10021.8372800994],[34841e-9,4.7881254926,13362.4497067992]],[[.00217310991,6.04472194776,3340.6124266998],[20976948e-11,3.14159265359,0],[12834709e-11,1.60810667915,6681.2248533996]]],[[[1.53033488271,0,0],[.1418495316,3.47971283528,3340.6124266998],[.00660776362,3.81783443019,6681.2248533996],[46179117e-11,4.15595316782,10021.8372800994],[8109733e-11,5.55958416318,2810.9214616052],[7485318e-11,1.77239078402,5621.8429232104],[5523191e-11,1.3643630377,2281.2304965106],[382516e-10,4.49407183687,13362.4497067992],[2306537e-11,.09081579001,2544.3144198834],[1999396e-11,5.36059617709,3337.0893083508],[2484394e-11,4.9254563992,2942.4634232916],[1960195e-11,4.74249437639,3344.1355450488],[1167119e-11,2.11260868341,5092.1519581158],[1102816e-11,5.00908403998,398.1490034082],[899066e-11,4.40791133207,529.6909650946],[992252e-11,5.83861961952,6151.533888305],[807354e-11,2.10217065501,1059.3819301892],[797915e-11,3.44839203899,796.2980068164],[740975e-11,1.49906336885,2146.1654164752]],[[.01107433345,2.03250524857,3340.6124266998],[.00103175887,2.37071847807,6681.2248533996],[128772e-9,0,0],[1081588e-10,2.70888095665,10021.8372800994]],[[44242249e-11,.47930604954,3340.6124266998],[8138042e-11,.86998389204,6681.2248533996]]]],Jupiter:[[[[.59954691494,0,0],[.09695898719,5.06191793158,529.6909650946],[.00573610142,1.44406205629,7.1135470008],[.00306389205,5.41734730184,1059.3819301892],[97178296e-11,4.14264726552,632.7837393132],[72903078e-11,3.64042916389,522.5774180938],[64263975e-11,3.41145165351,103.0927742186],[39806064e-11,2.29376740788,419.4846438752],[38857767e-11,1.27231755835,316.3918696566],[27964629e-11,1.7845459182,536.8045120954],[1358973e-10,5.7748104079,1589.0728952838],[8246349e-11,3.5822792584,206.1855484372],[8768704e-11,3.63000308199,949.1756089698],[7368042e-11,5.0810119427,735.8765135318],[626315e-10,.02497628807,213.299095438],[6114062e-11,4.51319998626,1162.4747044078],[4905396e-11,1.32084470588,110.2063212194],[5305285e-11,1.30671216791,14.2270940016],[5305441e-11,4.18625634012,1052.2683831884],[4647248e-11,4.69958103684,3.9321532631],[3045023e-11,4.31676431084,426.598190876],[2609999e-11,1.56667394063,846.0828347512],[2028191e-11,1.06376530715,3.1813937377],[1764763e-11,2.14148655117,1066.49547719],[1722972e-11,3.88036268267,1265.5674786264],[1920945e-11,.97168196472,639.897286314],[1633223e-11,3.58201833555,515.463871093],[1431999e-11,4.29685556046,625.6701923124],[973272e-11,4.09764549134,95.9792272178]],[[529.69096508814,0,0],[.00489503243,4.2208293947,529.6909650946],[.00228917222,6.02646855621,7.1135470008],[30099479e-11,4.54540782858,1059.3819301892],[2072092e-10,5.45943156902,522.5774180938],[12103653e-11,.16994816098,536.8045120954],[6067987e-11,4.42422292017,103.0927742186],[5433968e-11,3.98480737746,419.4846438752],[4237744e-11,5.89008707199,14.2270940016]],[[47233601e-11,4.32148536482,7.1135470008],[30649436e-11,2.929777887,529.6909650946],[14837605e-11,3.14159265359,0]]],[[[.02268615702,3.55852606721,529.6909650946],[.00109971634,3.90809347197,1059.3819301892],[.00110090358,0,0],[8101428e-11,3.60509572885,522.5774180938],[6043996e-11,4.25883108339,1589.0728952838],[6437782e-11,.30627119215,536.8045120954]],[[78203446e-11,1.52377859742,529.6909650946]]],[[[5.20887429326,0,0],[.25209327119,3.49108639871,529.6909650946],[.00610599976,3.84115365948,1059.3819301892],[.00282029458,2.57419881293,632.7837393132],[.00187647346,2.07590383214,522.5774180938],[86792905e-11,.71001145545,419.4846438752],[72062974e-11,.21465724607,536.8045120954],[65517248e-11,5.9799588479,316.3918696566],[29134542e-11,1.67759379655,103.0927742186],[30135335e-11,2.16132003734,949.1756089698],[23453271e-11,3.54023522184,735.8765135318],[22283743e-11,4.19362594399,1589.0728952838],[23947298e-11,.2745803748,7.1135470008],[13032614e-11,2.96042965363,1162.4747044078],[970336e-10,1.90669633585,206.1855484372],[12749023e-11,2.71550286592,1052.2683831884],[7057931e-11,2.18184839926,1265.5674786264],[6137703e-11,6.26418240033,846.0828347512],[2616976e-11,2.00994012876,1581.959348283]],[[.0127180152,2.64937512894,529.6909650946],[61661816e-11,3.00076460387,1059.3819301892],[53443713e-11,3.89717383175,522.5774180938],[31185171e-11,4.88276958012,536.8045120954],[41390269e-11,0,0]]]],Saturn:[[[[.87401354025,0,0],[.11107659762,3.96205090159,213.299095438],[.01414150957,4.58581516874,7.1135470008],[.00398379389,.52112032699,206.1855484372],[.00350769243,3.30329907896,426.598190876],[.00206816305,.24658372002,103.0927742186],[792713e-9,3.84007056878,220.4126424388],[23990355e-11,4.66976924553,110.2063212194],[16573588e-11,.43719228296,419.4846438752],[14906995e-11,5.76903183869,316.3918696566],[1582029e-10,.93809155235,632.7837393132],[14609559e-11,1.56518472,3.9321532631],[13160301e-11,4.44891291899,14.2270940016],[15053543e-11,2.71669915667,639.897286314],[13005299e-11,5.98119023644,11.0457002639],[10725067e-11,3.12939523827,202.2533951741],[5863206e-11,.23656938524,529.6909650946],[5227757e-11,4.20783365759,3.1813937377],[6126317e-11,1.76328667907,277.0349937414],[5019687e-11,3.17787728405,433.7117378768],[459255e-10,.61977744975,199.0720014364],[4005867e-11,2.24479718502,63.7358983034],[2953796e-11,.98280366998,95.9792272178],[387367e-10,3.22283226966,138.5174968707],[2461186e-11,2.03163875071,735.8765135318],[3269484e-11,.77492638211,949.1756089698],[1758145e-11,3.2658010994,522.5774180938],[1640172e-11,5.5050445305,846.0828347512],[1391327e-11,4.02333150505,323.5054166574],[1580648e-11,4.37265307169,309.2783226558],[1123498e-11,2.83726798446,415.5524906121],[1017275e-11,3.71700135395,227.5261894396],[848642e-11,3.1915017083,209.3669421749]],[[213.2990952169,0,0],[.01297370862,1.82834923978,213.299095438],[.00564345393,2.88499717272,7.1135470008],[93734369e-11,1.06311793502,426.598190876],[.00107674962,2.27769131009,206.1855484372],[40244455e-11,2.04108104671,220.4126424388],[19941774e-11,1.2795439047,103.0927742186],[10511678e-11,2.7488034213,14.2270940016],[6416106e-11,.38238295041,639.897286314],[4848994e-11,2.43037610229,419.4846438752],[4056892e-11,2.92133209468,110.2063212194],[3768635e-11,3.6496533078,3.9321532631]],[[.0011644133,1.17988132879,7.1135470008],[91841837e-11,.0732519584,213.299095438],[36661728e-11,0,0],[15274496e-11,4.06493179167,206.1855484372]]],[[[.04330678039,3.60284428399,213.299095438],[.00240348302,2.85238489373,426.598190876],[84745939e-11,0,0],[30863357e-11,3.48441504555,220.4126424388],[34116062e-11,.57297307557,206.1855484372],[1473407e-10,2.11846596715,639.897286314],[9916667e-11,5.79003188904,419.4846438752],[6993564e-11,4.7360468972,7.1135470008],[4807588e-11,5.43305312061,316.3918696566]],[[.00198927992,4.93901017903,213.299095438],[36947916e-11,3.14159265359,0],[17966989e-11,.5197943111,426.598190876]]],[[[9.55758135486,0,0],[.52921382865,2.39226219573,213.299095438],[.01873679867,5.2354960466,206.1855484372],[.01464663929,1.64763042902,426.598190876],[.00821891141,5.93520042303,316.3918696566],[.00547506923,5.0153261898,103.0927742186],[.0037168465,2.27114821115,220.4126424388],[.00361778765,3.13904301847,7.1135470008],[.00140617506,5.70406606781,632.7837393132],[.00108974848,3.29313390175,110.2063212194],[69006962e-11,5.94099540992,419.4846438752],[61053367e-11,.94037691801,639.897286314],[48913294e-11,1.55733638681,202.2533951741],[34143772e-11,.19519102597,277.0349937414],[32401773e-11,5.47084567016,949.1756089698],[20936596e-11,.46349251129,735.8765135318],[9796004e-11,5.20477537945,1265.5674786264],[11993338e-11,5.98050967385,846.0828347512],[208393e-9,1.52102476129,433.7117378768],[15298404e-11,3.0594381494,529.6909650946],[6465823e-11,.17732249942,1052.2683831884],[11380257e-11,1.7310542704,522.5774180938],[3419618e-11,4.94550542171,1581.959348283]],[[.0618298134,.2584351148,213.299095438],[.00506577242,.71114625261,206.1855484372],[.00341394029,5.79635741658,426.598190876],[.00188491195,.47215589652,220.4126424388],[.00186261486,3.14159265359,0],[.00143891146,1.40744822888,7.1135470008]],[[.00436902572,4.78671677509,213.299095438]]]],Uranus:[[[[5.48129294297,0,0],[.09260408234,.89106421507,74.7815985673],[.01504247898,3.6271926092,1.4844727083],[.00365981674,1.89962179044,73.297125859],[.00272328168,3.35823706307,149.5631971346],[70328461e-11,5.39254450063,63.7358983034],[68892678e-11,6.09292483287,76.2660712756],[61998615e-11,2.26952066061,2.9689454166],[61950719e-11,2.85098872691,11.0457002639],[2646877e-10,3.14152083966,71.8126531507],[25710476e-11,6.11379840493,454.9093665273],[2107885e-10,4.36059339067,148.0787244263],[17818647e-11,1.74436930289,36.6485629295],[14613507e-11,4.73732166022,3.9321532631],[11162509e-11,5.8268179635,224.3447957019],[1099791e-10,.48865004018,138.5174968707],[9527478e-11,2.95516862826,35.1640902212],[7545601e-11,5.236265824,109.9456887885],[4220241e-11,3.23328220918,70.8494453042],[40519e-9,2.277550173,151.0476698429],[3354596e-11,1.0654900738,4.4534181249],[2926718e-11,4.62903718891,9.5612275556],[349034e-10,5.48306144511,146.594251718],[3144069e-11,4.75199570434,77.7505439839],[2922333e-11,5.35235361027,85.8272988312],[2272788e-11,4.36600400036,70.3281804424],[2051219e-11,1.51773566586,.1118745846],[2148602e-11,.60745949945,38.1330356378],[1991643e-11,4.92437588682,277.0349937414],[1376226e-11,2.04283539351,65.2203710117],[1666902e-11,3.62744066769,380.12776796],[1284107e-11,3.11347961505,202.2533951741],[1150429e-11,.93343589092,3.1813937377],[1533221e-11,2.58594681212,52.6901980395],[1281604e-11,.54271272721,222.8603229936],[1372139e-11,4.19641530878,111.4301614968],[1221029e-11,.1990065003,108.4612160802],[946181e-11,1.19253165736,127.4717966068],[1150989e-11,4.17898916639,33.6796175129]],[[74.7815986091,0,0],[.00154332863,5.24158770553,74.7815985673],[24456474e-11,1.71260334156,1.4844727083],[9258442e-11,.4282973235,11.0457002639],[8265977e-11,1.50218091379,63.7358983034],[915016e-10,1.41213765216,149.5631971346]]],[[[.01346277648,2.61877810547,74.7815985673],[623414e-9,5.08111189648,149.5631971346],[61601196e-11,3.14159265359,0],[9963722e-11,1.61603805646,76.2660712756],[992616e-10,.57630380333,73.297125859]],[[34101978e-11,.01321929936,74.7815985673]]],[[[19.21264847206,0,0],[.88784984413,5.60377527014,74.7815985673],[.03440836062,.32836099706,73.297125859],[.0205565386,1.7829515933,149.5631971346],[.0064932241,4.52247285911,76.2660712756],[.00602247865,3.86003823674,63.7358983034],[.00496404167,1.40139935333,454.9093665273],[.00338525369,1.58002770318,138.5174968707],[.00243509114,1.57086606044,71.8126531507],[.00190522303,1.99809394714,1.4844727083],[.00161858838,2.79137786799,148.0787244263],[.00143706183,1.38368544947,11.0457002639],[93192405e-11,.17437220467,36.6485629295],[71424548e-11,4.24509236074,224.3447957019],[89806014e-11,3.66105364565,109.9456887885],[39009723e-11,1.66971401684,70.8494453042],[46677296e-11,1.39976401694,35.1640902212],[39025624e-11,3.36234773834,277.0349937414],[36755274e-11,3.88649278513,146.594251718],[30348723e-11,.70100838798,151.0476698429],[29156413e-11,3.180563367,77.7505439839],[22637073e-11,.72518687029,529.6909650946],[11959076e-11,1.7504339214,984.6003316219],[25620756e-11,5.25656086672,380.12776796]],[[.01479896629,3.67205697578,74.7815985673]]]],Neptune:[[[[5.31188633046,0,0],[.0179847553,2.9010127389,38.1330356378],[.01019727652,.48580922867,1.4844727083],[.00124531845,4.83008090676,36.6485629295],[42064466e-11,5.41054993053,2.9689454166],[37714584e-11,6.09221808686,35.1640902212],[33784738e-11,1.24488874087,76.2660712756],[16482741e-11,7727998e-11,491.5579294568],[9198584e-11,4.93747051954,39.6175083461],[899425e-10,.27462171806,175.1660598002]],[[38.13303563957,0,0],[16604172e-11,4.86323329249,1.4844727083],[15744045e-11,2.27887427527,38.1330356378]]],[[[.03088622933,1.44104372644,38.1330356378],[27780087e-11,5.91271884599,76.2660712756],[27623609e-11,0,0],[15355489e-11,2.52123799551,36.6485629295],[15448133e-11,3.50877079215,39.6175083461]]],[[[30.07013205828,0,0],[.27062259632,1.32999459377,38.1330356378],[.01691764014,3.25186135653,36.6485629295],[.00807830553,5.18592878704,1.4844727083],[.0053776051,4.52113935896,35.1640902212],[.00495725141,1.5710564165,491.5579294568],[.00274571975,1.84552258866,175.1660598002],[1201232e-10,1.92059384991,1021.2488945514],[.00121801746,5.79754470298,76.2660712756],[.00100896068,.3770272493,73.297125859],[.00135134092,3.37220609835,39.6175083461],[7571796e-11,1.07149207335,388.4651552382]]]]},aj=function(a){var b,c,d,e,f,g,h;let i=2e3+(a-14)/365.24217;return i<-500?-20+32*(b=(i-1820)/100)*b:i<500?(c=(b=i/100)*b,d=b*c,e=c*c,f=c*d,g=d*d,10583.6-1014.41*b+33.78311*c-5.952053*d-.1798452*e+.022174192*f+.0090316521*g):i<1600?(c=(b=(i-1e3)/100)*b,d=b*c,e=c*c,f=c*d,g=d*d,1574.2-556.01*b+71.23472*c+.319781*d-.8503463*e-.005050998*f+.0083572073*g):i<1700?(c=(b=i-1600)*b,d=b*c,120-.9808*b-.01532*c+d/7129):i<1800?(c=(b=i-1700)*b,d=b*c,e=c*c,8.83+.1603*b-.0059285*c+13336e-8*d-e/1174e3):i<1860?(c=(b=i-1800)*b,d=b*c,e=c*c,f=c*d,g=d*d,h=d*e,13.72-.332447*b+.0068612*c+.0041116*d-37436e-8*e+121272e-10*f-1699e-10*g+875e-12*h):i<1900?(c=(b=i-1860)*b,d=b*c,e=c*c,f=c*d,7.62+.5737*b-.251754*c+.01680668*d-4473624e-10*e+f/233174):i<1920?(c=(b=i-1900)*b,d=b*c,e=c*c,-2.79+1.494119*b-.0598939*c+.0061966*d-197e-6*e):i<1941?(c=(b=i-1920)*b,d=b*c,21.2+.84493*b-.0761*c+.0020936*d):i<1961?(c=(b=i-1950)*b,d=b*c,29.07+.407*b-c/233+d/2547):i<1986?(c=(b=i-1975)*b,d=b*c,45.45+1.067*b-c/260-d/718):i<2005?(c=(b=i-2e3)*b,d=b*c,e=c*c,f=c*d,63.86+.3345*b-.060374*c+.0017275*d+651814e-9*e+2373599e-11*f):i<2050?62.92+.32217*(b=i-2e3)+.005589*b*b:i<2150?-20+32*(b=(i-1820)/100)*b-.5628*(2150-i):-20+32*(b=(i-1820)/100)*b};function ak(a){return a+aj(a)/86400}class al{constructor(a){if(a instanceof al){this.date=a.date,this.ut=a.ut,this.tt=a.tt;return}if(a instanceof Date&&Number.isFinite(a.getTime())){this.date=a,this.ut=(a.getTime()-aa.getTime())/864e5,this.tt=ak(this.ut);return}if(Number.isFinite(a)){this.date=new Date(aa.getTime()+864e5*a),this.ut=a,this.tt=ak(this.ut);return}throw"Argument must be a Date object, an AstroTime object, or a numeric UTC Julian date."}static FromTerrestrialTime(a){let b=new al(a);for(;;){let c=a-b.tt;if(1e-12>Math.abs(c))return b;b=b.AddDays(c)}}toString(){return this.date.toISOString()}AddDays(a){return new al(this.ut+a)}}function am(a){return a instanceof al?a:new al(a)}function an(a){var b=a.tt/36525;return(((((-434e-10*b-576e-9)*b+.0020034)*b-1831e-7)*b-46.836769)*b+84381.406)/3600}function ao(a){if(!j||Math.abs(j.tt-a.tt)>1e-6){let b=function(a){function b(a){return a%1296e3*484813681109536e-20}let c=a.tt/36525,d=b(1287104.79305+129596581.0481*c),e=b(335779.526232+1739527262.8478*c),f=b(1072260.70369+1602961601.209*c),g=b(450160.398036-6962890.5431*c),h=Math.sin(g),i=Math.cos(g),j=(-0xa417da1-174666*c)*h+33386*i,k=(0x57c9b6b+9086*c)*i+15377*h,l=2*(e-f+g);return j+=(-0xc8f8da-1675*c)*(h=Math.sin(l))-13696*(i=Math.cos(l)),k+=(5730336-3015*c)*i-4587*h,j+=(-2276413-234*c)*(h=Math.sin(l=2*(e+g)))+2796*(i=Math.cos(l)),k+=(978459-485*c)*i+1374*h,j+=(2074554+207*c)*(h=Math.sin(l=2*g))-698*(i=Math.cos(l)),k+=(-897492+470*c)*i-291*h,{dpsi:-135e-6+1e-7*(j+=(1475877-3633*c)*(h=Math.sin(d))+11817*(i=Math.cos(d))),deps:388e-6+1e-7*(k+=(73871-184*c)*i-1924*h)}}(a),c=an(a),d=c+b.deps/3600;j={tt:a.tt,dpsi:b.dpsi,deps:b.deps,ee:b.dpsi*Math.cos(.017453292519943295*c)/15,mobl:c,tobl:d}}return j}function ap(a,b){return[a.rot[0][0]*b[0]+a.rot[1][0]*b[1]+a.rot[2][0]*b[2],a.rot[0][1]*b[0]+a.rot[1][1]*b[1]+a.rot[2][1]*b[2],a.rot[0][2]*b[0]+a.rot[1][2]*b[1]+a.rot[2][2]*b[2]]}function aq(a,b){let c=a.tt/36525,d=((((-951e-10*c+132851e-9)*c-.00114045)*c-1.0790069)*c+5038.481507)*c,e=((((3337e-10*c-467e-9)*c-.00772503)*c+.0512623)*c-.025754)*c+84381.406,f=((((-56e-9*c+170663e-9)*c-.00121197)*c-2.3814292)*c+10.556403)*c;d*=484813681109536e-20,e*=484813681109536e-20,f*=484813681109536e-20;let g=Math.sin(-d),h=Math.cos(-d),j=Math.sin(-e),k=Math.cos(-e),l=Math.sin(f),m=Math.cos(f),n=m*h-g*l*k,o=m*g*.9174821430652418+l*k*h*.9174821430652418-.397776969112606*l*j,p=m*g*.397776969112606+l*k*h*.397776969112606+.9174821430652418*l*j,q=-l*h-g*m*k,r=-l*g*.9174821430652418+m*k*h*.9174821430652418-.397776969112606*m*j,s=-l*g*.397776969112606+m*k*h*.397776969112606+.9174821430652418*m*j,t=g*j,u=-j*h*.9174821430652418-.397776969112606*k,v=-j*h*.397776969112606+.9174821430652418*k;if(b===i.Into2000)return new aw([[n,o,p],[q,r,s],[t,u,v]]);if(b===i.From2000)return new aw([[n,q,t],[o,r,u],[p,s,v]]);throw"Invalid precess direction"}function ar(a,b){let c=ao(a),d=.017453292519943295*c.mobl,e=.017453292519943295*c.tobl,f=484813681109536e-20*c.dpsi,g=Math.cos(d),h=Math.sin(d),j=Math.cos(e),k=Math.sin(e),l=Math.cos(f),m=Math.sin(f),n=-m*g,o=-m*h,p=m*j,q=l*g*j+h*k,r=l*h*j-g*k,s=m*k,t=l*g*k-h*j,u=l*h*k+g*j;if(b===i.From2000)return new aw([[l,p,s],[n,q,t],[o,r,u]]);if(b===i.Into2000)return new aw([[l,n,o],[p,q,r],[s,t,u]]);throw"Invalid precess direction"}class as{constructor(a,b,c,d){this.x=a,this.y=b,this.z=c,this.t=d}Length(){return Math.hypot(this.x,this.y,this.z)}}class at{constructor(a,b,c,d,e,f,g){this.x=a,this.y=b,this.z=c,this.vx=d,this.vy=e,this.vz=f,this.t=g}}class au{constructor(a,b,c){this.lat=ad(a),this.lon=ad(b),this.dist=ad(c)}}class av{constructor(a,b,c,d){this.ra=ad(a),this.dec=ad(b),this.dist=ad(c),this.vec=d}}class aw{constructor(a){this.rot=a}}function ax(a){var b,c;let d,e,f,g=am(a),h=function(a){let b=a.tt/36525;function c(a,b,c,d){let e=[];for(let f=0;f<=b-a;++f)e.push(function(a,b){let c,d=[];for(c=0;c<=b-a;++c)d.push(0);return{min:a,array:d}}(c,d));return{min:a,array:e}}function d(a,b,c){let d=a.array[b-a.min];return d.array[c-d.min]}function e(a,b,c,d){let e=a.array[b-a.min];e.array[c-e.min]=d}let f,g,h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,w,x,y,z,A,B,C=c(-6,6,1,4),D=c(-6,6,1,4);function E(a){return Math.sin(ab*a)}l=b*b,n=0,B=0,p=0,q=3422.7;var F,G,H,I,J,K,L,M,N,O,P=E(.19833+.05611*b),Q=E(.27869+.04508*b),R=E(.16827-.36903*b),S=E(.34734-5.37261*b),T=E(.10498-5.37899*b),U=E(.42681-.41855*b),V=E(.14943-5.37511*b);for(w=.84*P+.31*Q+14.27*R+7.26*S+.28*T+.24*U,x=2.94*P+.31*Q+14.27*R+9.34*S+1.12*T+.83*U,y=-6.4*P-1.89*U,z=.21*P+.31*Q+14.27*R-88.7*S-15.3*T+.24*U-1.86*V,A=w-y,m=-3332e-9*E(.59734-5.37261*b)-539e-9*E(.35498-5.37899*b)-64e-9*E(.39943-5.37511*b),r=ab*ae(.60643382+1336.85522467*b-313e-8*l)+w/ac,s=ab*ae(.37489701+1325.55240982*b+2565e-8*l)+x/ac,t=ab*ae(.99312619+99.99735956*b-44e-8*l)+y/ac,u=ab*ae(.25909118+1342.2278298*b-892e-8*l)+z/ac,v=ab*ae(.82736186+1236.85308708*b-397e-8*l)+A/ac,j=1;j<=4;++j){switch(j){case 1:h=s,g=4,i=1.000002208;break;case 2:h=t,g=3,i=.997504612-.002495388*b;break;case 3:h=u,g=4,i=1.000002708+139.978*m;break;case 4:h=v,g=6,i=1;break;default:throw`Internal error: I = ${j}`}for(e(C,0,j,1),e(C,1,j,Math.cos(h)*i),e(D,0,j,0),e(D,1,j,Math.sin(h)*i),k=2;k<=g;++k){let a,b;F=d(C,k-1,j),G=d(D,k-1,j),H=d(C,1,j),I=d(D,1,j),a=F*H-G*I,b=G*H+F*I,e(C,k,j,a),e(D,k,j,b)}for(k=1;k<=g;++k)J=-k,K=j,L=d(C,k,j),e(C,J,K,L),M=-k,N=j,O=-d(D,k,j),e(D,M,N,O)}function W(a,b,c,e){for(var f,g,h,i,j={x:1,y:0},k=[0,a,b,c,e],l=1;l<=4;++l){let a,b;0!==k[l]&&(f=j.x,g=j.y,h=d(C,k[l],l),i=d(D,k[l],l),a=f*h-g*i,b=g*h+f*i,j.x=a,j.y=b)}return j}function X(a,b,c,d,e,f,g,h){var i=W(e,f,g,h);n+=a*i.y,B+=b*i.y,p+=c*i.x,q+=d*i.x}function Y(a,b,c,d,e){return a*W(b,c,d,e).y}X(13.902,14.06,-.001,.2607,0,0,0,4),X(.403,-4.01,.394,.0023,0,0,0,3),X(2369.912,2373.36,.601,28.2333,0,0,0,2),X(-125.154,-112.79,-.725,-.9781,0,0,0,1),X(1.979,6.98,-.445,.0433,1,0,0,4),X(191.953,192.72,.029,3.0861,1,0,0,2),X(-8.466,-13.51,.455,-.1093,1,0,0,1),X(22639.5,22609.07,.079,186.5398,1,0,0,0),X(18.609,3.59,-.094,.0118,1,0,0,-1),X(-4586.465,-4578.13,-.077,34.3117,1,0,0,-2),X(3.215,5.44,.192,-.0386,1,0,0,-3),X(-38.428,-38.64,.001,.6008,1,0,0,-4),X(-.393,-1.43,-.092,.0086,1,0,0,-6),X(-.289,-1.59,.123,-.0053,0,1,0,4),X(-24.42,-25.1,.04,-.3,0,1,0,2),X(18.023,17.93,.007,.1494,0,1,0,1),X(-668.146,-126.98,-1.302,-.3997,0,1,0,0),X(.56,.32,-.001,-.0037,0,1,0,-1),X(-165.145,-165.06,.054,1.9178,0,1,0,-2),X(-1.877,-6.46,-.416,.0339,0,1,0,-4),X(.213,1.02,-.074,.0054,2,0,0,4),X(14.387,14.78,-.017,.2833,2,0,0,2),X(-.586,-1.2,.054,-.01,2,0,0,1),X(769.016,767.96,.107,10.1657,2,0,0,0),X(1.75,2.01,-.018,.0155,2,0,0,-1),X(-211.656,-152.53,5.679,-.3039,2,0,0,-2),X(1.225,.91,-.03,-.0088,2,0,0,-3),X(-30.773,-34.07,-.308,.3722,2,0,0,-4),X(-.57,-1.4,-.074,.0109,2,0,0,-6),X(-2.921,-11.75,.787,-.0484,1,1,0,2),X(1.267,1.52,-.022,.0164,1,1,0,1),X(-109.673,-115.18,.461,-.949,1,1,0,0),X(-205.962,-182.36,2.056,1.4437,1,1,0,-2),X(.233,.36,.012,-.0025,1,1,0,-3),X(-4.391,-9.66,-.471,.0673,1,1,0,-4),X(.283,1.53,-.111,.006,1,-1,0,4),X(14.577,31.7,-1.54,.2302,1,-1,0,2),X(147.687,138.76,.679,1.1528,1,-1,0,0),X(-1.089,.55,.021,0,1,-1,0,-1),X(28.475,23.59,-.443,-.2257,1,-1,0,-2),X(-.276,-.38,-.006,-.0036,1,-1,0,-3),X(.636,2.27,.146,-.0102,1,-1,0,-4),X(-.189,-1.68,.131,-.0028,0,2,0,2),X(-7.486,-.66,-.037,-.0086,0,2,0,0),X(-8.096,-16.35,-.74,.0918,0,2,0,-2),X(-5.741,-.04,0,-9e-4,0,0,2,2),X(.255,0,0,0,0,0,2,1),X(-411.608,-.2,0,-.0124,0,0,2,0),X(.584,.84,0,.0071,0,0,2,-1),X(-55.173,-52.14,0,-.1052,0,0,2,-2),X(.254,.25,0,-.0017,0,0,2,-3),X(.025,-1.67,0,.0031,0,0,2,-4),X(1.06,2.96,-.166,.0243,3,0,0,2),X(36.124,50.64,-1.3,.6215,3,0,0,0),X(-13.193,-16.4,.258,-.1187,3,0,0,-2),X(-1.187,-.74,.042,.0074,3,0,0,-4),X(-.293,-.31,-.002,.0046,3,0,0,-6),X(-.29,-1.45,.116,-.0051,2,1,0,2),X(-7.649,-10.56,.259,-.1038,2,1,0,0),X(-8.627,-7.59,.078,-.0192,2,1,0,-2),X(-2.74,-2.54,.022,.0324,2,1,0,-4),X(1.181,3.32,-.212,.0213,2,-1,0,2),X(9.703,11.67,-.151,.1268,2,-1,0,0),X(-.352,-.37,.001,-.0028,2,-1,0,-1),X(-2.494,-1.17,-.003,-.0017,2,-1,0,-2),X(.36,.2,-.012,-.0043,2,-1,0,-4),X(-1.167,-1.25,.008,-.0106,1,2,0,0),X(-7.412,-6.12,.117,.0484,1,2,0,-2),X(-.311,-.65,-.032,.0044,1,2,0,-4),X(.757,1.82,-.105,.0112,1,-2,0,2),X(2.58,2.32,.027,.0196,1,-2,0,0),X(2.533,2.4,-.014,-.0212,1,-2,0,-2),X(-.344,-.57,-.025,.0036,0,3,0,-2),X(-.992,-.02,0,0,1,0,2,2),X(-45.099,-.02,0,-.001,1,0,2,0),X(-.179,-9.52,0,-.0833,1,0,2,-2),X(-.301,-.33,0,.0014,1,0,2,-4),X(-6.382,-3.37,0,-.0481,1,0,-2,2),X(39.528,85.13,0,-.7136,1,0,-2,0),X(9.366,.71,0,-.0112,1,0,-2,-2),X(.202,.02,0,0,1,0,-2,-4),X(.415,.1,0,.0013,0,1,2,0),X(-2.152,-2.26,0,-.0066,0,1,2,-2),X(-1.44,-1.3,0,.0014,0,1,-2,2),X(.384,-.04,0,0,0,1,-2,-2),X(1.938,3.6,-.145,.0401,4,0,0,0),X(-.952,-1.58,.052,-.013,4,0,0,-2),X(-.551,-.94,.032,-.0097,3,1,0,0),X(-.482,-.57,.005,-.0045,3,1,0,-2),X(.681,.96,-.026,.0115,3,-1,0,0),X(-.297,-.27,.002,-9e-4,2,2,0,-2),X(.254,.21,-.003,0,2,-2,0,-2),X(-.25,-.22,.004,.0014,1,3,0,-2),X(-3.996,0,0,4e-4,2,0,2,0),X(.557,-.75,0,-.009,2,0,2,-2),X(-.459,-.38,0,-.0053,2,0,-2,2),X(-1.298,.74,0,4e-4,2,0,-2,0),X(.538,1.14,0,-.0141,2,0,-2,-2),X(.263,.02,0,0,1,1,2,0),X(.426,.07,0,-6e-4,1,1,-2,-2),X(-.304,.03,0,3e-4,1,-1,2,0),X(-.372,-.19,0,-.0027,1,-1,-2,2),X(.418,0,0,0,0,0,4,0),X(-.33,-.04,0,0,3,0,2,0),o=0+Y(-526.069,0,0,1,-2)+Y(-3.352,0,0,1,-4)+Y(44.297,1,0,1,-2)+Y(-6,1,0,1,-4)+Y(20.599,-1,0,1,0)+Y(-30.598,-1,0,1,-2)+Y(-24.649,-2,0,1,0)+Y(-2,-2,0,1,-2)+Y(-22.571,0,1,1,-2)+Y(10.985,0,-1,1,-2),n+=.82*E(.7736-62.5512*b)+.31*E(.0466-125.1025*b)+.35*E(.5785-25.1042*b)+.66*E(.4591+1335.8075*b)+.64*E(.313-91.568*b)+1.14*E(.148+1331.2898*b)+.21*E(.5918+1056.5859*b)+.44*E(.5784+1322.8595*b)+.24*E(.2275-5.7374*b)+.28*E(.2965+2.6929*b)+.33*E(.3132+6.3368*b);let Z=(1.000002708+139.978*m)*(18518.511+1.189+p)*Math.sin(f=u+B/ac)-6.24*Math.sin(3*f)+o;return{geo_eclip_lon:ab*ae((r+n/ac)/ab),geo_eclip_lat:Math.PI/648e3*Z,distance_au:4263520978299708e-20*ac/(.999953253*q)}}(g),j=h.distance_au*Math.cos(h.geo_eclip_lat),k=[j*Math.cos(h.geo_eclip_lon),j*Math.sin(h.geo_eclip_lon),h.distance_au*Math.sin(h.geo_eclip_lat)],l=(b=an(g),e=Math.cos(d=.017453292519943295*b),f=Math.sin(d),c=[k[0],k[1]*e-k[2]*f,k[1]*f+k[2]*e],ap(aq(g,i.Into2000),c));return new as(l[0],l[1],l[2],g)}function ay(a,b,c){let d=1,e=0;for(let f of a){let a=0;for(let[c,d,e]of f)a+=c*Math.cos(d+b*e);let g=d*a;c&&(g%=ab),e+=g,d*=b}return e}function az(a,b){let c=1,d=0,e=0,f=0;for(let g of a){let a=0,h=0;for(let[c,d,e]of g){let g=d+b*e;a+=c*e*Math.sin(g),f>0&&(h+=c*Math.cos(g))}e+=f*d*h-c*a,d=c,c*=b,++f}return e}function aA(a){return new aF(a[0]+44036e-11*a[1]-190919e-12*a[2],-479966e-12*a[0]+.917482137087*a[1]-.397776982902*a[2],.397776982902*a[1]+.917482137087*a[2])}function aB(a,b,c){let d=c*Math.cos(b);return[d*Math.cos(a),d*Math.sin(a),c*Math.sin(b)]}function aC(a,b){let c=b.tt/365250;return aA(aB(ay(a[0],c,!0),ay(a[1],c,!1),ay(a[2],c,!1))).ToAstroVector(b)}function aD(a,b,c,d){let e=d/(d+2959122082855911e-19),f=aC(ai[c],b);a.x+=e*f.x,a.y+=e*f.y,a.z+=e*f.z}let aE=[[-73e4,[-26.118207232108,-14.376168177825,3.384402515299],[.0016339372163656,-.0027861699588508,-.0013585880229445]],[-700800,[41.974905202127,-.448502952929,-12.770351505989],[73458569351457e-17,.0022785014891658,48619778602049e-17]],[-671600,[14.706930780744,44.269110540027,9.353698474772],[-.00210001479998,22295915939915e-17,70143443551414e-17]],[-642400,[-29.441003929957,-6.43016153057,6.858481011305],[84495803960544e-17,-.0030783914758711,-.0012106305981192]],[-613200,[39.444396946234,-6.557989760571,-13.913760296463],[.0011480029005873,.0022400006880665,35168075922288e-17]],[-584e3,[20.2303809507,43.266966657189,7.382966091923],[-.0019754081700585,53457141292226e-17,75929169129793e-17]],[-554800,[-30.65832536462,2.093818874552,9.880531138071],[61010603013347e-18,-.0031326500935382,-99346125151067e-17]],[-525600,[35.737703251673,-12.587706024764,-14.677847247563],[.0015802939375649,.0021347678412429,19074436384343e-17]],[-496400,[25.466295188546,41.367478338417,5.216476873382],[-.0018054401046468,8328308359951e-16,80260156912107e-17]],[-467200,[-29.847174904071,10.636426313081,12.297904180106],[-63257063052907e-17,-.0029969577578221,-74476074151596e-17]],[-438e3,[30.774692107687,-18.236637015304,-14.945535879896],[.0020113162005465,.0019353827024189,-20937793168297e-19]],[-408800,[30.243153324028,38.656267888503,2.938501750218],[-.0016052508674468,.0011183495337525,83333973416824e-17]],[-379600,[-27.288984772533,18.643162147874,14.023633623329],[-.0011856388898191,-.0027170609282181,-49015526126399e-17]],[-350400,[24.519605196774,-23.245756064727,-14.626862367368],[.0024322321483154,.0016062008146048,-23369181613312e-17]],[-321200,[34.505274805875,35.125338586954,.557361475637],[-.0013824391637782,.0013833397561817,84823598806262e-17]],[-292e3,[-23.275363915119,25.818514298769,15.055381588598],[-.0016062295460975,-.0023395961498533,-24377362639479e-17]],[-262800,[17.050384798092,-27.180376290126,-13.608963321694],[.0028175521080578,.0011358749093955,-49548725258825e-17]],[-233600,[38.093671910285,30.880588383337,-1.843688067413],[-.0011317697153459,.0016128814698472,84177586176055e-17]],[-204400,[-18.197852930878,31.932869934309,15.438294826279],[-.0019117272501813,-.0019146495909842,-19657304369835e-18]],[-175200,[8.528924039997,-29.618422200048,-11.805400994258],[.0031034370787005,5139363329243e-16,-77293066202546e-17]],[-146e3,[40.94685725864,25.904973592021,-4.256336240499],[-83652705194051e-17,.0018129497136404,8156422827306e-16]],[-116800,[-12.326958895325,36.881883446292,15.217158258711],[-.0021166103705038,-.001481442003599,17401209844705e-17]],[-87600,[-.633258375909,-30.018759794709,-9.17193287495],[.0032016994581737,-25279858672148e-17,-.0010411088271861]],[-58400,[42.936048423883,20.344685584452,-6.588027007912],[-50525450073192e-17,.0019910074335507,77440196540269e-17]],[-29200,[-5.975910552974,40.61180995846,14.470131723673],[-.0022184202156107,-.0010562361130164,33652250216211e-17]],[0,[-9.875369580774,-27.978926224737,-5.753711824704],[.0030287533248818,-.0011276087003636,-.0012651326732361]],[29200,[43.958831986165,14.214147973292,-8.808306227163],[-14717608981871e-17,.0021404187242141,71486567806614e-17]],[58400,[.67813676352,43.094461639362,13.243238780721],[-.0022358226110718,-63233636090933e-17,47664798895648e-17]],[87600,[-18.282602096834,-23.30503958666,-1.766620508028],[.0025567245263557,-.0019902940754171,-.0013943491701082]],[116800,[43.873338744526,7.700705617215,-10.814273666425],[23174803055677e-17,.0022402163127924,62988756452032e-17]],[146e3,[7.392949027906,44.382678951534,11.629500214854],[-.002193281545383,-21751799585364e-17,59556516201114e-17]],[175200,[-24.981690229261,-16.204012851426,2.466457544298],[.001819398914958,-.0026765419531201,-.0013848283502247]],[204400,[42.530187039511,.845935508021,-12.554907527683],[65059779150669e-17,.0022725657282262,51133743202822e-17]],[233600,[13.999526486822,44.462363044894,9.669418486465],[-.0021079296569252,17533423831993e-17,69128485798076e-17]],[262800,[-29.184024803031,-7.371243995762,6.493275957928],[93581363109681e-17,-.0030610357109184,-.0012364201089345]],[292e3,[39.831980671753,-6.078405766765,-13.909815358656],[.0011117769689167,.0022362097830152,36230548231153e-17]],[321200,[20.294955108476,43.417190420251,7.450091985932],[-.0019742157451535,53102050468554e-17,75938408813008e-17]],[350400,[-30.66999230216,2.318743558955,9.973480913858],[45605107450676e-18,-.0031308219926928,-99066533301924e-17]],[379600,[35.626122155983,-12.897647509224,-14.777586508444],[.0016015684949743,.0021171931182284,18002516202204e-17]],[408800,[26.133186148561,41.232139187599,5.00640132622],[-.0017857704419579,86046232702817e-17,80614690298954e-17]],[438e3,[-29.57674022923,11.863535943587,12.631323039872],[-72292830060955e-17,-.0029587820140709,-708242964503e-15]],[467200,[29.910805787391,-19.159019294,-15.013363865194],[.0020871080437997,.0018848372554514,-38528655083926e-18]],[496400,[31.375957451819,38.050372720763,2.433138343754],[-.0015546055556611,.0011699815465629,83565439266001e-17]],[525600,[-26.360071336928,20.662505904952,14.414696258958],[-.0013142373118349,-.0026236647854842,-42542017598193e-17]],[554800,[22.599441488648,-24.508879898306,-14.484045731468],[.0025454108304806,.0014917058755191,-30243665086079e-17]],[584e3,[35.877864013014,33.894226366071,-.224524636277],[-.0012941245730845,.0014560427668319,84762160640137e-17]],[613200,[-21.538149762417,28.204068269761,15.321973799534],[-.001731211740901,-.0021939631314577,-1631691327518e-16]],[642400,[13.971521374415,-28.339941764789,-13.083792871886],[.0029334630526035,91860931752944e-17,-59939422488627e-17]],[671600,[39.526942044143,28.93989736011,-2.872799527539],[-.0010068481658095,.001702113288809,83578230511981e-17]],[700800,[-15.576200701394,34.399412961275,15.466033737854],[-.0020098814612884,-.0017191109825989,70414782780416e-18]],[73e4,[4.24325283709,-30.118201690825,-10.707441231349],[.0031725847067411,1609846120227e-16,-90672150593868e-17]]];class aF{constructor(a,b,c){this.x=a,this.y=b,this.z=c}clone(){return new aF(this.x,this.y,this.z)}ToAstroVector(a){return new as(this.x,this.y,this.z,a)}static zero(){return new aF(0,0,0)}quadrature(){return this.x*this.x+this.y*this.y+this.z*this.z}add(a){return new aF(this.x+a.x,this.y+a.y,this.z+a.z)}sub(a){return new aF(this.x-a.x,this.y-a.y,this.z-a.z)}incr(a){this.x+=a.x,this.y+=a.y,this.z+=a.z}decr(a){this.x-=a.x,this.y-=a.y,this.z-=a.z}mul(a){return new aF(a*this.x,a*this.y,a*this.z)}div(a){return new aF(this.x/a,this.y/a,this.z/a)}mean(a){return new aF((this.x+a.x)/2,(this.y+a.y)/2,(this.z+a.z)/2)}neg(){return new aF(-this.x,-this.y,-this.z)}}class aG{constructor(a,b,c){this.tt=a,this.r=b,this.v=c}clone(){return new aG(this.tt,this.r,this.v)}sub(a){return new aG(this.tt,this.r.sub(a.r),this.v.sub(a.v))}}function aH(a,b,c,d){var e;let f,g,h,i,j,k,l,m,n,o,p,q,r,s,t=d/(d+2959122082855911e-19),u=(e=ai[c],f=b/365250,g=ay(e[0],f,!0),h=ay(e[1],f,!1),i=ay(e[2],f,!1),j=az(e[0],f),k=az(e[1],f),l=az(e[2],f),m=Math.cos(g),n=Math.sin(g),q=l*(o=Math.cos(h))*m-i*(p=Math.sin(h))*m*k-i*o*n*j,r=l*o*n-i*p*n*k+i*o*m*j,s=+(l*p)+i*o*k,new aG(b,aA(aB(g,h,i)),aA([q/365250,r/365250,s/365250])));return a.r.incr(u.r.mul(t)),a.v.incr(u.v.mul(t)),u}function aI(a,b,c){let d=c.sub(a),e=d.quadrature();return d.mul(b/(e*Math.sqrt(e)))}class aJ{constructor(a){let b=new aG(a,new aF(0,0,0),new aF(0,0,0));this.Jupiter=aH(b,a,h.Jupiter,2825345909524226e-22),this.Saturn=aH(b,a,h.Saturn,8459715185680659e-23),this.Uranus=aH(b,a,h.Uranus,1292024916781969e-23),this.Neptune=aH(b,a,h.Neptune,1524358900784276e-23),this.Jupiter.r.decr(b.r),this.Jupiter.v.decr(b.v),this.Saturn.r.decr(b.r),this.Saturn.v.decr(b.v),this.Uranus.r.decr(b.r),this.Uranus.v.decr(b.v),this.Neptune.r.decr(b.r),this.Neptune.v.decr(b.v),this.Sun=new aG(a,b.r.mul(-1),b.v.mul(-1))}Acceleration(a){let b=aI(a,2959122082855911e-19,this.Sun.r);return b.incr(aI(a,2825345909524226e-22,this.Jupiter.r)),b.incr(aI(a,8459715185680659e-23,this.Saturn.r)),b.incr(aI(a,1292024916781969e-23,this.Uranus.r)),b.incr(aI(a,1524358900784276e-23,this.Neptune.r)),b}}class aK{constructor(a,b,c,d){this.tt=a,this.r=b,this.v=c,this.a=d}clone(){return new aK(this.tt,this.r.clone(),this.v.clone(),this.a.clone())}}class aL{constructor(a,b){this.bary=a,this.grav=b}}function aM(a,b,c,d){return new aF(b.x+a*(c.x+a*d.x/2),b.y+a*(c.y+a*d.y/2),b.z+a*(c.z+a*d.z/2))}function aN(a,b,c){return new aF(b.x+a*c.x,b.y+a*c.y,b.z+a*c.z)}function aO(a,b){let c=a-b.tt,d=new aJ(a),e=aM(c,b.r,b.v,b.a),f=d.Acceleration(e).mean(b.a),g=aM(c,b.r,b.v,f),h=b.v.add(f.mul(c)),i=d.Acceleration(g);return new aL(d,new aK(a,g,h,i))}let aP=[];function aQ(a,b){let c=Math.floor(a);return c<0?0:c>=b?b-1:c}function aR(a){let b=function(a){let[b,[c,d,e],[f,g,h]]=a;return new aG(b,new aF(c,d,e),new aF(f,g,h))}(a),c=new aJ(b.tt),d=b.r.add(c.Sun.r),e=b.v.add(c.Sun.v),f=c.Acceleration(d);return new aL(c,new aK(b.tt,d,e,f))}function aS(a,b,c){let d=aR(a),e=Math.ceil((b-d.grav.tt)/c);for(let a=0;a<e;++a)d=aO(a+1===e?b:d.grav.tt+c,d.grav);return d}function aT(a,b){var c,d,e=am(b);if(a in ai)return aC(ai[a],e);if(a===h.Pluto){let a=function(a){let b,c,d,e=function(a,b){let c=aE[0][0];if(b<c||b>aE[50][0])return null;let d=aQ((b-c)/29200,50);if(!a[d]){let b=a[d]=[];b[0]=aR(aE[d]).grav,b[200]=aR(aE[d+1]).grav;let c,f=b[0].tt;for(c=1;c<200;++c)b[c]=aO(f+=146,b[c-1]).grav;f=b[200].tt;var e=[];for(e[200]=b[200],c=199;c>0;--c)e[c]=aO(f-=146,e[c+1]).grav;for(c=199;c>0;--c){let a=c/200;b[c].r=b[c].r.mul(1-a).add(e[c].r.mul(a)),b[c].v=b[c].v.mul(1-a).add(e[c].v.mul(a)),b[c].a=b[c].a.mul(1-a).add(e[c].a.mul(a))}}return a[d]}(aP,a.tt);if(e){let d=aQ((a.tt-e[0].tt)/146,200),f=e[d],g=e[d+1],h=f.a.mean(g.a),i=aM(a.tt-f.tt,f.r,f.v,h),j=aN(a.tt-f.tt,f.v,h),k=aM(a.tt-g.tt,g.r,g.v,h),l=aN(a.tt-g.tt,g.v,h),m=(a.tt-f.tt)/146;b=i.mul(1-m).add(k.mul(m)),c=j.mul(1-m).add(l.mul(m))}else{let e;b=(e=a.tt<aE[0][0]?aS(aE[0],a.tt,-146):aS(aE[50],a.tt,146)).grav.r,c=e.grav.v,d=e.bary}return d||(d=new aJ(a.tt)),b=b.sub(d.Sun.r),c=c.sub(d.Sun.v),new at(b.x,b.y,b.z,c.x,c.y,c.z,a)}(e);return new as(a.x,a.y,a.z,e)}if(a===h.Sun)return new as(0,0,0,e);if(a===h.Moon){var f=aC(ai.Earth,e),g=ax(e);return new as(f.x+g.x,f.y+g.y,f.z+g.z,e)}if(a===h.EMB){let a=aC(ai.Earth,e),b=ax(e);return new as(a.x+b.x/82.30056,a.y+b.y/82.30056,a.z+b.z/82.30056,e)}if(a===h.SSB){let a;return aD(a=new as(0,0,0,e),e,h.Jupiter,2825345909524226e-22),aD(a,e,h.Saturn,8459715185680659e-23),aD(a,e,h.Uranus,1292024916781969e-23),aD(a,e,h.Neptune,1524358900784276e-23),a}let i=ah(a);if(i){let a,b,f;return c=new au(i.dec,15*i.ra,i.dist),d=am(d=e),a=.017453292519943295*c.lat,b=.017453292519943295*c.lon,new as((f=c.dist*Math.cos(a))*Math.cos(b),f*Math.sin(b),c.dist*Math.sin(a),d)}throw`HelioVector: Unknown body "${a}"`}class aU{constructor(a,b,c,d){this.observerBody=a,this.targetBody=b,this.aberration=c,this.observerPos=d}Position(a){this.aberration&&(this.observerPos=aT(this.observerBody,a));let b=aT(this.targetBody,a);return new as(b.x-this.observerPos.x,b.y-this.observerPos.y,b.z-this.observerPos.z,a)}}(e=k||(k={}))[e.Pericenter=0]="Pericenter",e[e.Apocenter=1]="Apocenter",(f=l||(l={})).Penumbral="penumbral",f.Partial="partial",f.Annular="annular",f.Total="total",(g=m||(m={}))[g.Invalid=0]="Invalid",g[g.Ascending=1]="Ascending",g[g.Descending=-1]="Descending";class aV{constructor(a,b,c,d){this.ra=a,this.dec=b,this.spin=c,this.north=d}}let aW=new o.cE,aX=new o.cE,aY=new o.cE,aZ=new o.nd,a$=new o.nd,a_=new o.as;function a0(a){return a instanceof al?a:new al(a instanceof Date?a:new Date(a))}function a1(a,b=new o.cE){let{x:c,y:d,z:e}=a;return b.set(c,d,e)}function a2(a,b=new o.nd){let[c,d,e]=a.rot;return b.set(c[0],d[0],e[0],0,c[1],d[1],e[1],0,c[2],d[2],e[2],0,0,0,0,1)}function a3(a,c=new o.nd){var d,e;let f,g,h,j,k,l,m=a0(a);return a2((f=aq(d=am(d=m),i.From2000),g=ar(d,i.From2000),e=new aw([[g.rot[0][0]*f.rot[0][0]+g.rot[1][0]*f.rot[0][1]+g.rot[2][0]*f.rot[0][2],g.rot[0][1]*f.rot[0][0]+g.rot[1][1]*f.rot[0][1]+g.rot[2][1]*f.rot[0][2],g.rot[0][2]*f.rot[0][0]+g.rot[1][2]*f.rot[0][1]+g.rot[2][2]*f.rot[0][2]],[g.rot[0][0]*f.rot[1][0]+g.rot[1][0]*f.rot[1][1]+g.rot[2][0]*f.rot[1][2],g.rot[0][1]*f.rot[1][0]+g.rot[1][1]*f.rot[1][1]+g.rot[2][1]*f.rot[1][2],g.rot[0][2]*f.rot[1][0]+g.rot[1][2]*f.rot[1][1]+g.rot[2][2]*f.rot[1][2]],[g.rot[0][0]*f.rot[2][0]+g.rot[1][0]*f.rot[2][1]+g.rot[2][0]*f.rot[2][2],g.rot[0][1]*f.rot[2][0]+g.rot[1][1]*f.rot[2][1]+g.rot[2][1]*f.rot[2][2],g.rot[0][2]*f.rot[2][0]+g.rot[1][2]*f.rot[2][1]+g.rot[2][2]*f.rot[2][2]]]),j=Math.cos(h=.017453292519943295*ad(-15*function(a){if(!b||b.tt!==a.tt){let c,d,e=a.tt/36525,f=((15*ao(a).ee+.014506+((((-368e-10*e-29956e-9)*e-44e-8)*e+1.3915817)*e+4612.156534)*e)/3600+((d=((c=.779057273264+.00273781191135448*a.ut)+a.ut%1)%1*360)<0&&(d+=360),d))%360/15;f<0&&(f+=24),b={tt:a.tt,st:f}}return b.st}(am(m)))),k=Math.sin(h),(l=[[0,0,0],[0,0,0],[0,0,0]])[0][0]=j*e.rot[0][0]-k*e.rot[0][1],l[0][1]=k*e.rot[0][0]+j*e.rot[0][1],l[0][2]=e.rot[0][2],l[1][0]=j*e.rot[1][0]-k*e.rot[1][1],l[1][1]=k*e.rot[1][0]+j*e.rot[1][1],l[1][2]=e.rot[1][2],l[2][0]=j*e.rot[2][0]-k*e.rot[2][1],l[2][1]=k*e.rot[2][0]+j*e.rot[2][1],l[2][2]=e.rot[2][2],new aw(l)),c)}function a4(a,b,c,d,e){if(a1(function(a,b,c){let d=am(b);switch(a){case h.Earth:return new as(0,0,0,d);case h.Moon:return ax(d);default:let e=function(a,b,c,d){let e,f=am(a);if(ah(c)){let a=aT(c,f),d=aT(b,f);return new as(a.x-d.x,a.y-d.y,a.z-d.z,f)}e=aT(b,f);let g=new aU(b,c,d,e);return function(a,b){let c=b,d=0;for(let e=0;e<10;++e){let e=a(c),f=e.Length()/173.1446326846693;if(f>1)throw"Object is too distant for light-travel solver.";let g=b.AddDays(-f);if((d=Math.abs(g.tt-c.tt))<1e-9)return e;c=g}throw`Light-travel time solver did not converge: dt = ${d}`}(a=>g.Position(a),f)}(d,h.Earth,a,c);return e.t=d,e}}(a,b,!1),c),null!=d){let a=a3(b,a$).transpose();c.sub(aW.copy(d).applyMatrix4(a).multiplyScalar(6684587122671076e-27))}return c.normalize()}function a5(a){return Math.sqrt(Math.max(a,0))}function a6(a,b){return .5/b+a*(1-1/b)}let a7=new o.cE,a8=new o.cE,a9=new o.cE,ba=new WeakMap;function bb(a,b,c){let d=4*b;return c.set(a[d],a[d+1],a[d+2])}function bc(a,b,c){let d=function(a){(0,p.c)(a.image);let b=(0,p.a)(a.image.data)?a.image.data:(0,p.a)(a.userData.imageData)?a.userData.imageData:void 0;if(a.type===o.HN&&b instanceof Uint16Array){let a=ba.get(b.buffer);null==a?(b=new p.w(b.buffer),ba.set(b.buffer,b)):b=a}return b}(a);if(null==d)return c.setScalar(0);(0,p.c)(a.image);let{width:e,height:f}=a.image,g=(0,p.O)(b.x,0,1)*(e-1),h=(0,p.O)(b.y,0,1)*(f-1),i=Math.floor(g),j=Math.floor(h),k=g-i,l=i%e,m=(l+1)%e,n=j%f,q=(n+1)%f,r=bb(d,n*e+l,a7),s=bb(d,n*e+m,a8),t=r.lerp(s,k),u=bb(d,q*e+l,a8),v=bb(d,q*e+m,a9),w=u.lerp(v,k);return c.copy(t.lerp(w,h-j))}let bd=new o.cE,be=new o.cE,bf=new o.wq;function bg(a,b,c,d=new o.Es,{ellipsoid:e=q.f.WGS84,correctAltitude:f=!0}={},g=M.DEFAULT){let h=bd.copy(b);if(f){let a=e.projectOnSurface(b,be);null!=a&&h.sub(e.getOsculatingSphereCenter(a,g.bottomRadius,be))}let i=h.length(),j=h.dot(c),{topRadius:k}=g,l=-j-Math.sqrt(j**2-i**2+k**2);if(l>0&&(i=k,j+=l),i>k)be.set(1,1,1);else{let b=j/i;!function(a,b,c){let{bottomRadius:d}=a;return c<0&&b**2*(c**2-1)+d**2>=0}(g,i,b)?bc(a,function(a,b,c,d){let{topRadius:e,bottomRadius:f}=a,g=Math.sqrt(e**2-f**2),h=a5(b**2-f**2),i=function(a,b,c){let{topRadius:d}=a;return Math.max(-b*c+a5(b**2*(c**2-1)+d**2),0)}(a,b,c),j=e-b;return d.set(a6((i-j)/(h+g-j),256),a6(h/g,64))}(g,i,b,bf),be):be.setScalar(0)}let m=be.multiply(g.solarIrradiance).multiply(g.sunRadianceToRelativeLuminance);return d.setFromVector3(m)}let bh=`// Based on: https://github.com/pmndrs/postprocessing/blob/v6.37.4/src/materials/glsl/depth-mask.frag

#include <common>
#include <packing>

#include "core/depth"

#ifdef GL_FRAGMENT_PRECISION_HIGH
uniform highp sampler2D depthBuffer0;
uniform highp sampler2D depthBuffer1;
#else // GL_FRAGMENT_PRECISION_HIGH
uniform mediump sampler2D depthBuffer0;
uniform mediump sampler2D depthBuffer1;
#endif // GL_FRAGMENT_PRECISION_HIGH

uniform sampler2D inputBuffer;
uniform vec2 cameraNearFar;
uniform bool inverted;

float getViewZ(const float depth) {
  #ifdef PERSPECTIVE_CAMERA
  return perspectiveDepthToViewZ(depth, cameraNearFar.x, cameraNearFar.y);
  #else // PERSPECTIVE_CAMERA
  return orthographicDepthToViewZ(depth, cameraNearFar.x, cameraNearFar.y);
  #endif // PERSPECTIVE_CAMERA
}

varying vec2 vUv;

void main() {
  vec2 depth;

  #if DEPTH_PACKING_0 == 3201
  depth.x = unpackRGBAToDepth(texture2D(depthBuffer0, vUv));
  #else // DEPTH_PACKING_0 == 3201
  depth.x = reverseLogDepth(texture2D(depthBuffer0, vUv).r, cameraNearFar.x, cameraNearFar.y);
  #endif // DEPTH_PACKING_0 == 3201

  #if DEPTH_PACKING_1 == 3201
  depth.y = unpackRGBAToDepth(texture2D(depthBuffer1, vUv));
  #else // DEPTH_PACKING_1 == 3201
  depth.y = reverseLogDepth(texture2D(depthBuffer1, vUv).r, cameraNearFar.x, cameraNearFar.y);
  #endif // DEPTH_PACKING_1 == 3201

  bool isMaxDepth = depth.x == 1.0;

  #ifdef PERSPECTIVE_CAMERA
  depth.x = viewZToOrthographicDepth(getViewZ(depth.x), cameraNearFar.x, cameraNearFar.y);
  depth.y = viewZToOrthographicDepth(getViewZ(depth.y), cameraNearFar.x, cameraNearFar.y);
  #endif // PERSPECTIVE_CAMERA

  #if DEPTH_TEST_STRATEGY == 0
  // Decide based on depth test.
  bool keep = depthTest(depth.x, depth.y);

  #elif DEPTH_TEST_STRATEGY == 1
  // Always keep max depth.
  bool keep = isMaxDepth || depthTest(depth.x, depth.y);

  #else // DEPTH_TEST_STRATEGY
  // Always discard max depth.
  bool keep = !isMaxDepth && depthTest(depth.x, depth.y);

  #endif // DEPTH_TEST_STRATEGY

  if (inverted) {
    keep = !keep;
  }
  if (keep) {
    gl_FragColor = texture2D(inputBuffer, vUv);
  } else {
    discard;
  }
}
`;class bi extends n.u{constructor(a,b){super("LightingMaskPass"),this.selection=new n.h,this.needsSwap=!1,this.needsDepthTexture=!0,this.renderPass=new n.K(a,b,new o.p$),this.renderPass.ignoreBackground=!0,this.renderPass.skipShadowMapUpdate=!0,this.renderPass.selection=this.selection,this.depthTexture=new o.ei(1,1,o.MC),this.renderTarget=new o.qL(1,1,{format:o.Tr,depthTexture:this.depthTexture}),this.depthCopyPass0=new n._({depthPacking:o.Wq}),this.depthCopyPass1=new n._({depthPacking:o.Wq}),this.clearPass=new n.X(!0,!1,!1),this.clearPass.overrideClearColor=new o.Es(0xffffff),this.clearPass.overrideClearAlpha=1;let c=new n.x;c.fragmentShader=(0,p.Z)(bh,{core:{depth:t}}),c.uniforms.inverted=new o.MY(!1),c.copyCameraSettings(b),c.depthBuffer0=this.depthCopyPass0.texture,c.depthPacking0=o.Wq,c.depthBuffer1=this.depthCopyPass1.texture,c.depthPacking1=o.Wq,c.depthMode=o.WO,c.maxDepthStrategy=n.f.DISCARD_MAX_DEPTH,this.depthMaskMaterial=c,this.depthMaskPass=new n.i(c)}set mainScene(a){this.renderPass.mainScene=a}set mainCamera(a){this.renderPass.mainCamera=a,this.depthMaskMaterial.copyCameraSettings(a)}initialize(a,b,c){this.renderPass.initialize(a,b,c),this.clearPass.initialize(a,b,c),this.depthMaskPass.initialize(a,b,c)}setDepthTexture(a,b=o.Yx){this.depthCopyPass0.setDepthTexture(a,b),this.depthCopyPass1.setDepthTexture(this.depthTexture,b)}render(a,b,c,d,e){let f=a.autoClear;a.autoClear=!1,this.depthCopyPass0.render(a,null,null),this.renderPass.render(a,this.renderTarget,null),this.depthCopyPass1.render(a,null,null),this.clearPass.render(a,this.renderTarget,null),this.depthMaskPass.render(a,null,this.renderTarget),a.autoClear=f}setSize(a,b){this.renderTarget.setSize(a,b),this.depthCopyPass0.setSize(a,b),this.depthCopyPass1.setSize(a,b)}get texture(){return this.renderTarget.texture}get selectionLayer(){return this.selection.layer}set selectionLayer(a){this.selection.layer=a}get inverted(){return this.depthMaskMaterial.uniforms.inverted.value}set inverted(a){this.depthMaskMaterial.uniforms.inverted.value=a}}let bj=`precision highp float;
precision highp sampler3D;

#include "bruneton/definitions"
#include "bruneton/common"
#include "bruneton/precompute"

uniform AtmosphereParameters ATMOSPHERE;

uniform sampler2D transmittanceTexture;

layout(location = 0) out vec4 outputColor;

void main() {
  vec3 deltaIrradiance;
  vec3 irradiance;
  deltaIrradiance = ComputeDirectIrradianceTexture(
    ATMOSPHERE,
    transmittanceTexture,
    gl_FragCoord.xy
  );
  irradiance = vec3(0.0);
  outputColor = vec4(OUTPUT, 1.0);
}
`,bk=`precision highp float;
precision highp sampler3D;

#include "bruneton/definitions"
#include "bruneton/common"
#include "bruneton/precompute"

uniform AtmosphereParameters ATMOSPHERE;

uniform mat3 luminanceFromRadiance;
uniform sampler3D singleRayleighScatteringTexture;
uniform sampler3D singleMieScatteringTexture;
uniform sampler3D multipleScatteringTexture;
uniform int scatteringOrder;

layout(location = 0) out vec4 outputColor;

void main() {
  vec3 deltaIrradiance;
  vec3 irradiance;
  deltaIrradiance = ComputeIndirectIrradianceTexture(
    ATMOSPHERE,
    singleRayleighScatteringTexture,
    singleMieScatteringTexture,
    multipleScatteringTexture,
    gl_FragCoord.xy,
    scatteringOrder
  );
  irradiance = luminanceFromRadiance * deltaIrradiance;
  outputColor = vec4(OUTPUT, 1.0);
}
`,bl=`precision highp float;
precision highp sampler3D;

#include "bruneton/definitions"
#include "bruneton/common"
#include "bruneton/precompute"

uniform AtmosphereParameters ATMOSPHERE;

uniform mat3 luminanceFromRadiance;
uniform sampler2D transmittanceTexture;
uniform sampler3D scatteringDensityTexture;
uniform int layer;

layout(location = 0) out vec4 outputColor;

void main() {
  vec4 deltaMultipleScattering;
  vec4 scattering;
  float nu;
  deltaMultipleScattering.rgb = ComputeMultipleScatteringTexture(
    ATMOSPHERE,
    transmittanceTexture,
    scatteringDensityTexture,
    vec3(gl_FragCoord.xy, float(layer) + 0.5),
    nu
  );
  deltaMultipleScattering.a = 1.0;
  scattering = vec4(
    luminanceFromRadiance * deltaMultipleScattering.rgb / RayleighPhaseFunction(nu),
    0.0
  );
  outputColor = OUTPUT;
}
`,bm=`precision highp float;
precision highp sampler3D;

#include "bruneton/definitions"
#include "bruneton/common"
#include "bruneton/precompute"

uniform AtmosphereParameters ATMOSPHERE;

uniform sampler2D transmittanceTexture;
uniform sampler3D singleRayleighScatteringTexture;
uniform sampler3D singleMieScatteringTexture;
uniform sampler3D multipleScatteringTexture;
uniform sampler2D irradianceTexture;
uniform int scatteringOrder;
uniform int layer;

layout(location = 0) out vec4 scatteringDensity;

void main() {
  scatteringDensity.rgb = ComputeScatteringDensityTexture(
    ATMOSPHERE,
    transmittanceTexture,
    singleRayleighScatteringTexture,
    singleMieScatteringTexture,
    multipleScatteringTexture,
    irradianceTexture,
    vec3(gl_FragCoord.xy, float(layer) + 0.5),
    scatteringOrder
  );
  scatteringDensity.a = 1.0;
}
`,bn=`precision highp float;
precision highp sampler3D;

#include "bruneton/definitions"
#include "bruneton/common"
#include "bruneton/precompute"

uniform AtmosphereParameters ATMOSPHERE;

uniform mat3 luminanceFromRadiance;
uniform sampler2D transmittanceTexture;
uniform int layer;

layout(location = 0) out vec4 outputColor;

void main() {
  vec4 deltaRayleigh;
  vec4 deltaMie;
  vec4 scattering;
  vec4 singleMieScattering;
  ComputeSingleScatteringTexture(
    ATMOSPHERE,
    transmittanceTexture,
    vec3(gl_FragCoord.xy, float(layer) + 0.5),
    deltaRayleigh.rgb,
    deltaMie.rgb
  );
  deltaRayleigh.a = 1.0;
  deltaMie.a = 1.0;
  scattering = vec4(
    luminanceFromRadiance * deltaRayleigh.rgb,
    (luminanceFromRadiance * deltaMie.rgb).r
  );
  singleMieScattering.rgb = luminanceFromRadiance * deltaMie.rgb;
  singleMieScattering.a = 1.0;
  outputColor = OUTPUT;
}
`,bo=`precision highp float;
precision highp sampler3D;

#include "bruneton/definitions"
#include "bruneton/common"
#include "bruneton/precompute"

uniform AtmosphereParameters ATMOSPHERE;

layout(location = 0) out vec4 transmittance;

void main() {
  transmittance.rgb = ComputeTransmittanceToTopAtmosphereBoundaryTexture(
    ATMOSPHERE,
    gl_FragCoord.xy
  );
  transmittance.a = 1.0;
}
`,bp=`
  precision highp float;
  in vec2 position;
  void main() {
    gl_Position = vec4(position, 1.0, 1.0);
  }
`;function bq(a,b,c){let d=new o.qL(b,c,{depthBuffer:!1,type:a,format:o.W1}),e=d.texture;return e.minFilter=o.VV,e.magFilter=o.VV,e.wrapS=o.Jr,e.wrapT=o.Jr,e.colorSpace=o.Ik,d}function br(a,b,c,d){let e=new o.KR(b,c,d,{depthBuffer:!1,type:a,format:o.W1}),f=e.texture;return f.minFilter=o.VV,f.magFilter=o.VV,f.wrapS=o.Jr,f.wrapT=o.Jr,f.wrapR=o.Jr,f.colorSpace=o.Ik,e}async function bs(a,b,c){let{width:d,height:e}=b,f=c.type===o.HN?new Uint16Array(d*e*4):new Float32Array(d*e*4);await a.readRenderTargetPixelsAsync(b,0,0,b.width,b.height,f),c.userData.imageData=f}class bt{constructor(a){this.lambdas=new o.cE,this.luminanceFromRadiance=new o.hm,a===o.HN&&(this.opticalDepth=bq(a,256,64)),this.deltaIrradiance=bq(a,64,16),this.deltaRayleighScattering=br(a,256,128,32),this.deltaMieScattering=br(a,256,128,32),this.deltaScatteringDensity=br(a,256,128,32),this.deltaMultipleScattering=this.deltaRayleighScattering}dispose(){this.opticalDepth?.dispose(),this.deltaIrradiance.dispose(),this.deltaRayleighScattering.dispose(),this.deltaMieScattering.dispose(),this.deltaScatteringDensity.dispose()}}class bu extends o.or{constructor(a){super({glslVersion:o.n,vertexShader:bp,...a,defines:{TRANSMITTANCE_TEXTURE_WIDTH:"256",TRANSMITTANCE_TEXTURE_HEIGHT:"64",SCATTERING_TEXTURE_R_SIZE:"32",SCATTERING_TEXTURE_MU_SIZE:"128",SCATTERING_TEXTURE_MU_S_SIZE:"32",SCATTERING_TEXTURE_NU_SIZE:"8",IRRADIANCE_TEXTURE_WIDTH:"64",IRRADIANCE_TEXTURE_HEIGHT:"16",...a.defines}})}set additive(a){this.transparent=a,this.blending=a?o.UM:o.A1,this.blendEquation=o.qR,this.blendEquationAlpha=o.qR,this.blendSrc=o.Vt,this.blendDst=o.Vt,this.blendSrcAlpha=o.Vt,this.blendDstAlpha=o.Vt}setUniforms(a){let b=this.uniforms;null!=b.luminanceFromRadiance&&b.luminanceFromRadiance.value.copy(a.luminanceFromRadiance),null!=b.singleRayleighScatteringTexture&&(b.singleRayleighScatteringTexture.value=a.deltaRayleighScattering.texture),null!=b.singleMieScatteringTexture&&(b.singleMieScatteringTexture.value=a.deltaMieScattering.texture),null!=b.multipleScatteringTexture&&(b.multipleScatteringTexture.value=a.deltaMultipleScattering.texture),null!=b.scatteringDensityTexture&&(b.scatteringDensityTexture.value=a.deltaScatteringDensity.texture),null!=b.irradianceTexture&&(b.irradianceTexture.value=a.deltaIrradiance.texture)}}let bv={width:256,height:64},bw={width:256,height:128,depth:32},bx={width:64,height:16};class by extends o.cD{constructor({format:a="exr",type:b=o.HN,combinedScattering:c=!0,higherOrderScattering:d=!0}={},e){super(e),this.format=a,this.type=b,this.combinedScattering=c,this.higherOrderScattering=d}setType(a){return this.type=(0,p.g)(a)?o.h5:o.HN,this}load(a,b,c,d){let e={},f=({key:f,loader:g,path:h})=>(g.setRequestHeader(this.requestHeader),g.setPath(this.path),g.setWithCredentials(this.withCredentials),g.load(function(){var a;return a="object"==typeof arguments[0]?arguments[0]:[].slice.call(arguments),function(a){var b=[];if(0===a.length)return"";if("string"!=typeof a[0])throw TypeError("Url must be a string. Received "+a[0]);if(a[0].match(/^[^/:]+:\/*$/)&&a.length>1){var c=a.shift();a[0]=c+a[0]}a[0].match(/^file:\/\/\//)?a[0]=a[0].replace(/^([^/:]+):\/*/,"$1:///"):a[0]=a[0].replace(/^([^/:]+):\/*/,"$1://");for(var d=0;d<a.length;d++){var e=a[d];if("string"!=typeof e)throw TypeError("Url must be a string. Received "+e);""!==e&&(d>0&&(e=e.replace(/^[\/]+/,"")),e=d<a.length-1?e.replace(/[\/]+$/,""):e.replace(/[\/]+$/,"/"),b.push(e))}var f=b.join("/"),g=(f=f.replace(/\/(\?|&|#[^!])/g,"$1")).split("?");return g.shift()+(g.length>0?"?":"")+g.join("&")}(a)}(a,h),a=>{a.type=this.type,this.type===o.h5&&((0,p.c)(a.image),null!=a.image.data&&(a.image.data=new Float32Array(new p.w(a.image.data?.buffer)))),a.minFilter=o.VV,a.magFilter=o.VV,e[`${f}Texture`]=a,null!=e.irradianceTexture&&null!=e.scatteringTexture&&null!=e.transmittanceTexture&&(this.combinedScattering||null!=e.singleMieScatteringTexture)&&(!this.higherOrderScattering||null!=e.higherOrderScatteringTexture)&&b?.(e)},c,d));return"exr"===this.format?{transmittanceTexture:f({key:"transmittance",loader:new p.B(bv,this.manager),path:"transmittance.exr"}),scatteringTexture:f({key:"scattering",loader:new p.b(bw,this.manager),path:"scattering.exr"}),irradianceTexture:f({key:"irradiance",loader:new p.B(bx,this.manager),path:"irradiance.exr"}),singleMieScatteringTexture:this.combinedScattering?void 0:f({key:"singleMieScattering",loader:new p.b(bw,this.manager),path:"single_mie_scattering.exr"}),higherOrderScatteringTexture:this.higherOrderScattering?f({key:"higherOrderScattering",loader:new p.b(bw,this.manager),path:"higher_order_scattering.exr"}):void 0}:{transmittanceTexture:f({key:"transmittance",loader:new p.s(o.U7,p.K,bv,this.manager),path:"transmittance.bin"}),scatteringTexture:f({key:"scattering",loader:new p.s(o.HY,p.K,bw,this.manager),path:"scattering.bin"}),irradianceTexture:f({key:"irradiance",loader:new p.s(o.U7,p.K,bx,this.manager),path:"irradiance.bin"}),singleMieScatteringTexture:this.combinedScattering?void 0:f({key:"singleMieScattering",loader:new p.s(o.HY,p.K,bw,this.manager),path:"single_mie_scattering.bin"}),higherOrderScatteringTexture:this.higherOrderScattering?f({key:"higherOrderScattering",loader:new p.s(o.HY,p.K,bw,this.manager),path:"higher_order_scattering.bin"}):void 0}}}let bz=1/Math.sqrt(Math.PI),bA=Math.sqrt(3)/(2*Math.sqrt(Math.PI)),bB=new o.cE,bC=new o.cE,bD=new o.wq,bE=new o.hm,bF={ellipsoid:q.f.WGS84,correctAltitude:!0};class bG extends o.Te{constructor(a,b=M.DEFAULT){super(),this.atmosphere=b,this.worldToECEFMatrix=new o.nd;let{irradianceTexture:c=null,ellipsoid:d,correctAltitude:e,sunDirection:f}={...bF,...a};this.irradianceTexture=c,this.ellipsoid=d,this.correctAltitude=e,this.sunDirection=f?.clone()??new o.cE}update(){if(null==this.irradianceTexture)return;let a=this.worldToECEFMatrix,b=bE.setFromMatrix4(a).transpose(),c=this.getWorldPosition(bB).applyMatrix4(a);if(this.correctAltitude){let a=this.ellipsoid.projectOnSurface(c,bC);null!=a&&c.add(D(a,this.atmosphere.bottomRadius,this.ellipsoid,bC))}let d=c.length(),e=c.dot(this.sunDirection)/d,f=function({topRadius:a,bottomRadius:b},c,d,e){return e.set(a6(.5*d+.5,64),a6((c-b)/(a-b),16))}(this.atmosphere,d,e,bD),g=bc(this.irradianceTexture,f,bC);g.multiply(this.atmosphere.skyRadianceToRelativeLuminance);let h=this.ellipsoid.getSurfaceNormal(c).applyMatrix3(b),i=this.sh.coefficients;i[0].copy(g).multiplyScalar(bz),i[1].copy(g).multiplyScalar(bA*h.y),i[2].copy(g).multiplyScalar(bA*h.z),i[3].copy(g).multiplyScalar(bA*h.x)}}let bH=`precision highp float;
precision highp sampler3D;

#define RECIPROCAL_PI 0.3183098861837907

#include "core/raySphereIntersection"

#include "bruneton/definitions"

uniform AtmosphereParameters ATMOSPHERE;
uniform vec3 SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
uniform vec3 SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;

uniform sampler2D transmittance_texture;
uniform sampler3D scattering_texture;
uniform sampler2D irradiance_texture;
uniform sampler3D single_mie_scattering_texture;
uniform sampler3D higher_order_scattering_texture;

#include "bruneton/common"
#include "bruneton/runtime"

uniform vec3 sunDirection;
uniform float cosSunAngularRadius;
uniform vec3 moonDirection;
uniform float moonAngularRadius;
uniform float lunarRadianceScale;
uniform vec3 groundAlbedo;

#include "sky"

#ifdef HAS_SHADOW_LENGTH
uniform sampler2D shadowLengthBuffer;
#endif // HAS_SHADOW_LENGTH

in vec2 vUv;
in vec3 vCameraPosition;
in vec3 vRayDirection;

layout(location = 0) out vec4 outputColor;

#include <mrt_layout>

void main() {
  float shadowLength = 0.0;
  #ifdef HAS_SHADOW_LENGTH
  shadowLength = texture(shadowLengthBuffer, vUv).r;
  #endif // HAS_SHADOW_LENGTH

  vec3 cameraPosition = vCameraPosition;
  vec3 rayDirection = normalize(vRayDirection);
  vec3 dRDdx = dFdx(rayDirection);
  vec3 dRDdy = dFdy(rayDirection);
  float fragmentAngle = length(dRDdx + dRDdy) / length(rayDirection);

  #ifdef GROUND_ALBEDO

  float r = length(cameraPosition);
  float mu = dot(cameraPosition, rayDirection) / r;
  bool intersectsGround = RayIntersectsGround(ATMOSPHERE, r, mu);
  if (intersectsGround) {
    float distanceToGround = raySphereFirstIntersection(
      cameraPosition,
      rayDirection,
      ATMOSPHERE.bottom_radius
    );
    vec3 groundPosition = rayDirection * distanceToGround + cameraPosition;
    vec3 surfaceNormal = normalize(groundPosition);
    vec3 skyIrradiance;
    vec3 sunIrradiance = GetSunAndSkyIrradiance(
      cameraPosition,
      surfaceNormal,
      sunDirection,
      skyIrradiance
    );
    vec3 transmittance;
    vec3 inscatter = GetSkyRadianceToPoint(
      cameraPosition,
      ATMOSPHERE.bottom_radius * surfaceNormal,
      shadowLength,
      sunDirection,
      transmittance
    );
    vec3 radiance = groundAlbedo * RECIPROCAL_PI * (sunIrradiance + skyIrradiance);
    outputColor.rgb = radiance * transmittance + inscatter;
  } else {
    outputColor.rgb = getSkyRadiance(
      cameraPosition,
      rayDirection,
      shadowLength,
      sunDirection,
      moonDirection,
      moonAngularRadius,
      lunarRadianceScale,
      fragmentAngle
    );
  }

  #else // GROUND_ALBEDO

  outputColor.rgb = getSkyRadiance(
    cameraPosition,
    rayDirection,
    shadowLength,
    sunDirection,
    moonDirection,
    moonAngularRadius,
    lunarRadianceScale,
    fragmentAngle
  );

  #endif // GROUND_ALBEDO

  outputColor.a = 1.0;

  #include <mrt_output>
}
`,bI=`precision highp float;
precision highp sampler3D;

uniform mat4 inverseProjectionMatrix;
uniform mat4 inverseViewMatrix;
uniform vec3 cameraPosition;
uniform mat4 worldToECEFMatrix;
uniform vec3 altitudeCorrection;

layout(location = 0) in vec3 position;

out vec2 vUv;
out vec3 vCameraPosition;
out vec3 vRayDirection;

void getCameraRay(out vec3 origin, out vec3 direction) {
  bool isPerspective = inverseProjectionMatrix[2][3] != 0.0; // 4th entry in the 3rd column

  if (isPerspective) {
    // Calculate the camera ray for a perspective camera.
    vec4 viewPosition = inverseProjectionMatrix * vec4(position, 1.0);
    vec4 worldDirection = inverseViewMatrix * vec4(viewPosition.xyz, 0.0);
    origin = cameraPosition;
    direction = worldDirection.xyz;
  } else {
    // Unprojected points to calculate direction.
    vec4 nearPoint = inverseProjectionMatrix * vec4(position.xy, -1.0, 1.0);
    vec4 farPoint = inverseProjectionMatrix * vec4(position.xy, -0.9, 1.0);
    nearPoint /= nearPoint.w;
    farPoint /= farPoint.w;

    // Calculate world values
    vec4 worldDirection = inverseViewMatrix * vec4(farPoint.xyz - nearPoint.xyz, 0.0);
    vec4 worldOrigin = inverseViewMatrix * nearPoint;

    // Outputs
    direction = worldDirection.xyz;
    origin = worldOrigin.xyz;
  }
}

void main() {
  vUv = position.xy * 0.5 + 0.5;

  vec3 direction, origin;
  getCameraRay(origin, direction);

  vec3 cameraPositionECEF = (worldToECEFMatrix * vec4(origin, 1.0)).xyz;
  vCameraPosition = (cameraPositionECEF + altitudeCorrection) * METER_TO_LENGTH_UNIT;
  vRayDirection = (worldToECEFMatrix * vec4(direction, 0.0)).xyz;

  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`;var bJ=Object.defineProperty,bK=(a,b,c,d)=>{for(var e,f=void 0,g=a.length-1;g>=0;g--)(e=a[g])&&(f=e(b,c,f)||f);return f&&bJ(b,c,f),f};let bL={...$,sun:!0,moon:!0,moonAngularRadius:.0045,lunarRadianceScale:1,ground:!0,groundAlbedo:new o.Es(0)};class bM extends _{constructor(a){let{sun:b,moon:c,moonDirection:d,moonAngularRadius:e,lunarRadianceScale:f,ground:g,groundAlbedo:h,...i}={...bL,...a};super({name:"SkyMaterial",glslVersion:o.n,vertexShader:bI,fragmentShader:(0,p.Z)(bH,{core:{raySphereIntersection:y},bruneton:{common:F,definitions:G,runtime:H},sky:P}),...i,uniforms:{inverseProjectionMatrix:new o.MY(new o.nd),inverseViewMatrix:new o.MY(new o.nd),moonDirection:new o.MY(d?.clone()??new o.cE),moonAngularRadius:new o.MY(e),lunarRadianceScale:new o.MY(f),groundAlbedo:new o.MY(h.clone()),shadowLengthBuffer:new o.MY(null),...i.uniforms},defines:{PERSPECTIVE_CAMERA:"1"},depthWrite:!1,depthTest:!0}),this.shadowLength=null,this.sun=b,this.moon=c,this.ground=g}onBeforeRender(a,b,c,d,e,f){super.onBeforeRender(a,b,c,d,e,f);let{uniforms:g,defines:h}=this;g.inverseProjectionMatrix.value.copy(c.projectionMatrixInverse),g.inverseViewMatrix.value.copy(c.matrixWorld);let i=null!=h.PERSPECTIVE_CAMERA,j=!0===c.isPerspectiveCamera;j!==i&&(j?h.PERSPECTIVE_CAMERA="1":delete h.PERSPECTIVE_CAMERA,this.needsUpdate=!0);let k=this.groundAlbedo,l=null!=h.GROUND_ALBEDO,m=0!==k.r||0!==k.g||0!==k.b;m!==l&&(m?this.defines.GROUND_ALBEDO="1":delete this.defines.GROUND_ALBEDO,this.needsUpdate=!0);let n=this.shadowLength,o=null!=h.HAS_SHADOW_LENGTH,p=null!=n;p!==o&&(p?h.HAS_SHADOW_LENGTH="1":(delete h.HAS_SHADOW_LENGTH,g.shadowLengthBuffer.value=null),this.needsUpdate=!0),p&&(g.shadowLengthBuffer.value=n.map)}get moonDirection(){return this.uniforms.moonDirection.value}get moonAngularRadius(){return this.uniforms.moonAngularRadius.value}set moonAngularRadius(a){this.uniforms.moonAngularRadius.value=a}get lunarRadianceScale(){return this.uniforms.lunarRadianceScale.value}set lunarRadianceScale(a){this.uniforms.lunarRadianceScale.value=a}get groundAlbedo(){return this.uniforms.groundAlbedo.value}}bK([(0,p.e)("SUN")],bM.prototype,"sun"),bK([(0,p.e)("MOON")],bM.prototype,"moon"),bK([(0,p.e)("GROUND")],bM.prototype,"ground");class bN extends o.ld{constructor(a){super();let b=new Int16Array(a),c=new Uint8Array(a),d=new o.k4(b,5),e=new o.k4(c,10);this.setAttribute("position",new o.Zq(d,3,0,!0)),this.setAttribute("magnitude",new o.Zq(e,1,6,!0)),this.setAttribute("color",new o.Zq(e,3,7,!0)),this.boundingSphere=new o.L0(new o.cE,1)}}let bO=`precision highp float;
precision highp sampler3D;

#include "bruneton/definitions"

uniform AtmosphereParameters ATMOSPHERE;
uniform vec3 SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
uniform vec3 SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;

uniform sampler2D transmittance_texture;
uniform sampler3D scattering_texture;
uniform sampler2D irradiance_texture;
uniform sampler3D single_mie_scattering_texture;
uniform sampler3D higher_order_scattering_texture;

#include "bruneton/common"
#include "bruneton/runtime"

uniform vec3 sunDirection;

in vec3 vCameraPosition;
in vec3 vRayDirection;

layout(location = 0) out vec4 outputColor;

#include <mrt_layout>

in vec3 vColor;

void main() {
  #if !defined(PERSPECTIVE_CAMERA)
  outputColor = vec4(0.0);
  discard; // Rendering celestial objects without perspective doesn't make sense.
  #endif // !defined(PERSPECTIVE_CAMERA)

  #ifdef BACKGROUND
  vec3 rayDirection = normalize(vRayDirection);
  float r = length(vCameraPosition);
  float mu = dot(vCameraPosition, rayDirection) / r;

  if (RayIntersectsGround(ATMOSPHERE, r, mu)) {
    discard;
  }

  vec3 transmittance;
  vec3 radiance = GetSkyRadiance(
    vCameraPosition,
    normalize(vRayDirection),
    0.0, // Shadow length
    sunDirection,
    transmittance
  );
  radiance += transmittance * vColor;
  outputColor = vec4(radiance, 1.0);
  #else // BACKGROUND
  outputColor = vec4(vColor, 1.0);
  #endif // BACKGROUND

  #include <mrt_output>
}
`,bP=`precision highp float;
precision highp sampler3D;

#define saturate(x) clamp(x, 0.0, 1.0)

uniform mat4 projectionMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 viewMatrix;
uniform mat4 matrixWorld;
uniform vec3 cameraPosition;
uniform float cameraFar;
uniform mat4 worldToECEFMatrix;
uniform vec3 altitudeCorrection;
uniform float pointSize;
uniform vec2 magnitudeRange;
uniform float intensity;

layout(location = 0) in vec3 position;
layout(location = 1) in float magnitude;
layout(location = 2) in vec3 color;

out vec3 vCameraPosition;
out vec3 vRayDirection;
out vec3 vEllipsoidCenter;
out vec3 vColor;

void main() {
  // Magnitude is stored between 0 to 1 within the given range.
  float m = mix(magnitudeRange.x, magnitudeRange.y, magnitude);
  vec3 v = pow(vec3(10.0), -vec3(magnitudeRange, m) / 2.5);
  vColor = vec3(intensity * color);
  vColor *= saturate((v.z - v.y) / (v.x - v.y));

  #ifdef BACKGROUND
  vec3 worldDirection = normalize(matrixWorld * vec4(position, 1.0)).xyz;
  vec3 cameraPositionECEF = (worldToECEFMatrix * vec4(cameraPosition, 1.0)).xyz;
  vCameraPosition = (cameraPositionECEF + altitudeCorrection) * METER_TO_LENGTH_UNIT;
  vRayDirection = (worldToECEFMatrix * vec4(worldDirection, 0.0)).xyz;
  gl_Position =
    projectionMatrix * viewMatrix * vec4(cameraPosition + worldDirection * cameraFar, 1.0);
  #else // BACKGROUND
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  #endif // BACKGROUND

  gl_PointSize = pointSize;
}
`;var bQ=Object.defineProperty,bR=(a,b,c,d)=>{for(var e,f=void 0,g=a.length-1;g>=0;g--)(e=a[g])&&(f=e(b,c,f)||f);return f&&bQ(b,c,f),f};let bS={...$,pointSize:1,intensity:1,background:!0,ground:!0};class bT extends _{constructor(a){let{pointSize:b,intensity:c,background:d,ground:e,...f}={...bS,...a};super({name:"StarsMaterial",glslVersion:o.n,vertexShader:bP,fragmentShader:(0,p.Z)(bO,{bruneton:{common:F,definitions:G,runtime:H}}),...f,uniforms:{projectionMatrix:new o.MY(new o.nd),modelViewMatrix:new o.MY(new o.nd),viewMatrix:new o.MY(new o.nd),matrixWorld:new o.MY(new o.nd),cameraFar:new o.MY(0),pointSize:new o.MY(0),magnitudeRange:new o.MY(new o.wq(-2,8)),intensity:new o.MY(c),...f.uniforms},defines:{PERSPECTIVE_CAMERA:"1"},depthWrite:!0,depthTest:!0}),this.pointSize=b,this.background=d,this.ground=e}onBeforeRender(a,b,c,d,e,f){super.onBeforeRender(a,b,c,d,e,f);let g=this.uniforms;g.projectionMatrix.value.copy(c.projectionMatrix),g.modelViewMatrix.value.copy(c.modelViewMatrix),g.viewMatrix.value.copy(c.matrixWorldInverse),g.matrixWorld.value.copy(e.matrixWorld),g.cameraFar.value=c.far,g.pointSize.value=this.pointSize*a.getPixelRatio();let h=!0===c.isPerspectiveCamera;null!=this.defines.PERSPECTIVE_CAMERA!==h&&(h?this.defines.PERSPECTIVE_CAMERA="1":delete this.defines.PERSPECTIVE_CAMERA,this.needsUpdate=!0)}get magnitudeRange(){return this.uniforms.magnitudeRange.value}get intensity(){return this.uniforms.intensity.value}set intensity(a){this.uniforms.intensity.value=a}}bR([(0,p.e)("BACKGROUND")],bT.prototype,"background"),bR([(0,p.e)("GROUND")],bT.prototype,"ground");let bU=new o.cE,bV=new o.hm,bW={ellipsoid:q.f.WGS84,correctAltitude:!0,distance:1};class bX extends o.ya{constructor(a,b=M.DEFAULT){super(),this.atmosphere=b,this.worldToECEFMatrix=new o.nd;let{irradianceTexture:c=null,ellipsoid:d,correctAltitude:e,sunDirection:f,distance:g}={...bW,...a};this.transmittanceTexture=c,this.ellipsoid=d,this.correctAltitude=e,this.sunDirection=f?.clone()??new o.cE,this.distance=g}update(){let a=this.worldToECEFMatrix,b=bV.setFromMatrix4(a).transpose();if(this.position.copy(this.sunDirection).applyMatrix3(b).normalize().multiplyScalar(this.distance).add(this.target.position),null==this.transmittanceTexture)return;let c=this.target.getWorldPosition(bU).applyMatrix4(a);bg(this.transmittanceTexture,c,this.sunDirection,this.color,{ellipsoid:this.ellipsoid,correctAltitude:this.correctAltitude},this.atmosphere)}}a.s(["A",0,W,"D",0,L,"L",0,bi,"P",0,class{constructor(a,{type:b=(0,p.g)(a)?o.h5:o.HN,combinedScattering:c=!0,higherOrderScattering:d=!0}={}){this.transmittanceMaterial=new bu({fragmentShader:(0,p.Z)(bo,{bruneton:{common:F,definitions:G,precompute:I}})}),this.directIrradianceMaterial=new bu({fragmentShader:(0,p.Z)(bj,{bruneton:{common:F,definitions:G,precompute:I}}),uniforms:{transmittanceTexture:new o.MY(null)}}),this.singleScatteringMaterial=new bu({fragmentShader:(0,p.Z)(bn,{bruneton:{common:F,definitions:G,precompute:I}}),uniforms:{luminanceFromRadiance:new o.MY(new o.hm),transmittanceTexture:new o.MY(null),layer:new o.MY(0)}}),this.scatteringDensityMaterial=new bu({fragmentShader:(0,p.Z)(bm,{bruneton:{common:F,definitions:G,precompute:I}}),uniforms:{transmittanceTexture:new o.MY(null),singleRayleighScatteringTexture:new o.MY(null),singleMieScatteringTexture:new o.MY(null),multipleScatteringTexture:new o.MY(null),irradianceTexture:new o.MY(null),scatteringOrder:new o.MY(0),layer:new o.MY(0)}}),this.indirectIrradianceMaterial=new bu({fragmentShader:(0,p.Z)(bk,{bruneton:{common:F,definitions:G,precompute:I}}),uniforms:{luminanceFromRadiance:new o.MY(new o.hm),singleRayleighScatteringTexture:new o.MY(null),singleMieScatteringTexture:new o.MY(null),multipleScatteringTexture:new o.MY(null),scatteringOrder:new o.MY(0)}}),this.multipleScatteringMaterial=new bu({fragmentShader:(0,p.Z)(bl,{bruneton:{common:F,definitions:G,precompute:I}}),uniforms:{luminanceFromRadiance:new o.MY(new o.hm),transmittanceTexture:new o.MY(null),scatteringDensityTexture:new o.MY(null),layer:new o.MY(0)}}),this.mesh=new o.kE(new o.CQ(2,2)),this.scene=new o.P6().add(this.mesh),this.camera=new o.VT,this.updating=!1,this.renderer=a,this.type=b,this.transmittanceRenderTarget=bq(b,256,64),this.scatteringRenderTarget=br(b,256,128,32),this.irradianceRenderTarget=bq(b,64,16),c||(this.singleMieScatteringRenderTarget=br(b,256,128,32)),d&&(this.higherOrderScatteringRenderTarget=br(b,256,128,32)),this.textures={transmittanceTexture:this.transmittanceRenderTarget.texture,scatteringTexture:this.scatteringRenderTarget.texture,irradianceTexture:this.irradianceRenderTarget.texture,singleMieScatteringTexture:this.singleMieScatteringRenderTarget?.texture,higherOrderScatteringTexture:this.higherOrderScatteringRenderTarget?.texture}}render3DRenderTarget(a,b){for(let c=0;c<a.depth;++c)b.uniforms.layer.value=c,this.renderer.setRenderTarget(a,c),this.renderer.render(this.scene,this.camera)}computeTransmittance(a){let b=this.transmittanceMaterial;delete b.defines.TRANSMITTANCE_PRECISION_LOG,b.needsUpdate=!0,this.mesh.material=b,this.renderer.setRenderTarget(a.renderTarget),this.renderer.render(this.scene,this.camera)}computeOpticalDepth(a){let b=this.transmittanceMaterial;b.defines.TRANSMITTANCE_PRECISION_LOG="1",b.needsUpdate=!0,this.mesh.material=b,this.renderer.setRenderTarget(a.renderTarget),this.renderer.render(this.scene,this.camera)}computeDirectIrradiance(a){let b=this.directIrradianceMaterial;b.defines.OUTPUT=a.output,b.additive=a.additive,this.type===o.HN?b.defines.TRANSMITTANCE_PRECISION_LOG="1":delete b.defines.TRANSMITTANCE_PRECISION_LOG,b.needsUpdate=!0,b.uniforms.transmittanceTexture.value=a.context.opticalDepth?.texture??this.transmittanceRenderTarget.texture,this.mesh.material=b,this.renderer.setRenderTarget(a.renderTarget),this.renderer.render(this.scene,this.camera)}computeSingleScattering(a){let b=this.singleScatteringMaterial;b.defines.OUTPUT=a.output,b.additive=a.additive,this.type===o.HN?b.defines.TRANSMITTANCE_PRECISION_LOG="1":delete b.defines.TRANSMITTANCE_PRECISION_LOG,b.needsUpdate=!0,b.uniforms.transmittanceTexture.value=a.context.opticalDepth?.texture??this.transmittanceRenderTarget.texture,b.setUniforms(a.context),this.mesh.material=b,this.render3DRenderTarget(a.renderTarget,b)}computeScatteringDensity(a){let b=this.scatteringDensityMaterial;this.type===o.HN?b.defines.TRANSMITTANCE_PRECISION_LOG="1":delete b.defines.TRANSMITTANCE_PRECISION_LOG,b.needsUpdate=!0;let c=b.uniforms;c.transmittanceTexture.value=a.context.opticalDepth?.texture??this.transmittanceRenderTarget.texture,c.scatteringOrder.value=a.scatteringOrder,b.setUniforms(a.context),this.mesh.material=b,this.render3DRenderTarget(a.renderTarget,b)}computeIndirectIrradiance(a){let b=this.indirectIrradianceMaterial;b.defines.OUTPUT=a.output,b.additive=a.additive,b.needsUpdate=!0,b.uniforms.scatteringOrder.value=a.scatteringOrder-1,b.setUniforms(a.context),this.mesh.material=b,this.renderer.setRenderTarget(a.renderTarget),this.renderer.render(this.scene,this.camera)}computeMultipleScattering(a){let b=this.multipleScatteringMaterial;b.defines.OUTPUT=a.output,b.additive=a.additive,this.type===o.HN?b.defines.TRANSMITTANCE_PRECISION_LOG="1":delete b.defines.TRANSMITTANCE_PRECISION_LOG,b.needsUpdate=!0,b.uniforms.transmittanceTexture.value=a.context.opticalDepth?.texture??this.transmittanceRenderTarget.texture,b.setUniforms(a.context),this.mesh.material=b,this.render3DRenderTarget(a.renderTarget,b)}*precompute(a,b){this.computeTransmittance({renderTarget:this.transmittanceRenderTarget}),this.type===o.HN&&(function(a){if(!a)throw Error("Invariant failed")}(null!=a.opticalDepth),this.computeOpticalDepth({renderTarget:a.opticalDepth})),this.computeDirectIrradiance({renderTarget:a.deltaIrradiance,context:a,output:"deltaIrradiance",additive:!1}),this.computeDirectIrradiance({renderTarget:this.irradianceRenderTarget,context:a,output:"irradiance",additive:b}),this.renderer.setRenderTarget(null),yield,this.computeSingleScattering({renderTarget:a.deltaRayleighScattering,context:a,output:"deltaRayleigh",additive:!1}),this.computeSingleScattering({renderTarget:a.deltaMieScattering,context:a,output:"deltaMie",additive:!1}),this.computeSingleScattering({renderTarget:this.scatteringRenderTarget,context:a,output:"scattering",additive:b}),null!=this.singleMieScatteringRenderTarget&&this.computeSingleScattering({renderTarget:this.singleMieScatteringRenderTarget,context:a,output:"singleMieScattering",additive:b}),this.renderer.setRenderTarget(null),yield;for(let b=2;b<=4;++b)this.computeScatteringDensity({renderTarget:a.deltaScatteringDensity,context:a,scatteringOrder:b}),this.computeIndirectIrradiance({renderTarget:a.deltaIrradiance,context:a,scatteringOrder:b,output:"deltaIrradiance",additive:!1}),this.computeIndirectIrradiance({renderTarget:this.irradianceRenderTarget,context:a,scatteringOrder:b,output:"irradiance",additive:!0}),this.computeMultipleScattering({renderTarget:a.deltaMultipleScattering,context:a,output:"deltaMultipleScattering",additive:!1}),this.computeMultipleScattering({renderTarget:this.scatteringRenderTarget,context:a,output:"scattering",additive:!0}),null!=this.higherOrderScatteringRenderTarget&&this.computeMultipleScattering({renderTarget:this.higherOrderScatteringRenderTarget,context:a,output:"scattering",additive:!0}),this.renderer.setRenderTarget(null),yield}async update(a=M.DEFAULT){let b;this.updating=!0;let c=a.toUniform();this.transmittanceMaterial.uniforms.ATMOSPHERE=c,this.directIrradianceMaterial.uniforms.ATMOSPHERE=c,this.singleScatteringMaterial.uniforms.ATMOSPHERE=c,this.scatteringDensityMaterial.uniforms.ATMOSPHERE=c,this.indirectIrradianceMaterial.uniforms.ATMOSPHERE=c,this.multipleScatteringMaterial.uniforms.ATMOSPHERE=c;let d=this.renderer,e=new bt(this.type);e.lambdas.set(680,550,440),e.luminanceFromRadiance.identity();let f=d.autoClear;return d.autoClear=!1,await (b=this.precompute(e,!1)[Symbol.iterator](),new Promise((a,c)=>{let d=()=>{try{let{value:c,done:e}=b.next();!0===e?a(c):E(d)}catch(a){c(a instanceof Error?a:Error())}};E(d)})),d.autoClear=f,e.dispose(),await bs(this.renderer,this.transmittanceRenderTarget,this.transmittanceRenderTarget.texture),await bs(this.renderer,this.irradianceRenderTarget,this.irradianceRenderTarget.texture),this.updating=!1,this.disposeQueue?.(),this.textures}dispose(a={}){if(this.updating){this.disposeQueue=()=>{this.dispose(a),this.disposeQueue=void 0};return}let{textures:b=!0}=a;b||(this.transmittanceRenderTarget.textures.splice(0,1),this.scatteringRenderTarget.textures.splice(0,1),this.irradianceRenderTarget.textures.splice(0,1),this.singleMieScatteringRenderTarget?.textures.splice(0,1),this.higherOrderScatteringRenderTarget?.textures.splice(0,1)),this.transmittanceRenderTarget.dispose(),this.scatteringRenderTarget.dispose(),this.irradianceRenderTarget.dispose(),this.singleMieScatteringRenderTarget?.dispose(),this.higherOrderScatteringRenderTarget?.dispose(),this.transmittanceMaterial.dispose(),this.directIrradianceMaterial.dispose(),this.singleScatteringMaterial.dispose(),this.scatteringDensityMaterial.dispose(),this.indirectIrradianceMaterial.dispose(),this.multipleScatteringMaterial.dispose(),this.mesh.geometry.dispose()}},"S",0,bG,"a",0,_,"b",0,M,"c",0,by,"d",0,bM,"e",0,bN,"f",0,bT,"g",0,bX,"h",0,V,"i",0,$,"j",0,a2,"k",0,a1,"l",0,a3,"m",0,function(a,b=new o.cE,c){let d=a0(a);return a4(h.Moon,d,b,c).applyMatrix4(a3(d,aZ))},"n",0,function(a,b=new o.cE,c){return a4(h.Moon,a0(a),b,c)},"o",0,function(a,b=new o.nd){let c=a0(a),d=function(a,b){let c,d,e,f,g,j,k,l,m=am(b),n=m.tt,o=n/36525;switch(a){case h.Sun:c=286.13,d=63.87,e=84.176+14.1844*n;break;case h.Mercury:c=281.0103-.0328*o,d=61.4155-.0049*o,e=329.5988+6.1385108*n+.01067257*Math.sin(.017453292519943295*(174.7910857+4.092335*n))-.00112309*Math.sin(.017453292519943295*(349.5821714+8.18467*n))-1104e-7*Math.sin(.017453292519943295*(164.3732571+12.277005*n))-2539e-8*Math.sin(.017453292519943295*(339.1643429+16.36934*n))-571e-8*Math.sin(.017453292519943295*(153.9554286+20.461675*n));break;case h.Venus:c=272.76,d=67.16,e=160.2-1.4813688*n;break;case h.Earth:var p,q;return p=[0,0,1],q=ap(ar(m,i.Into2000),p),k=new av((f=function(a){let b,c,d=a.x*a.x+a.y*a.y,e=Math.sqrt(d+a.z*a.z);if(0===d){if(0===a.z)throw"Zero-length vector not allowed.";c=0,b=a.z<0?-90:90}else(c=57.29577951308232*Math.atan2(a.y,a.x))<0&&(c+=360),b=57.29577951308232*Math.atan2(a.z,Math.sqrt(d));return new au(b,c,e)}(j=new as((g=ap(aq(m,i.Into2000),q))[0],g[1],g[2],m))).lon/15,f.lat,f.dist,j),l=190.41375788700253+360.9856122880876*m.ut,new aV(k.ra,k.dec,l,j);case h.Moon:let r=.017453292519943295*(125.045-.0529921*n),s=.017453292519943295*(250.089-.1059842*n),t=.017453292519943295*(260.008+13.0120009*n),u=.017453292519943295*(176.625+13.3407154*n),v=.017453292519943295*(311.589+26.4057084*n),w=.017453292519943295*(134.963+13.064993*n),x=.017453292519943295*(15.134-.1589763*n),y=.017453292519943295*(25.053+12.9590088*n);c=269.9949+.0031*o-3.8787*Math.sin(r)-.1204*Math.sin(s)+.07*Math.sin(t)-.0172*Math.sin(u)+.0072*Math.sin(v)-.0052*Math.sin(x)+.0043*Math.sin(y),d=66.5392+.013*o+1.5419*Math.cos(r)+.0239*Math.cos(s)-.0278*Math.cos(t)+.0068*Math.cos(u)-.0029*Math.cos(v)+9e-4*Math.cos(w)+8e-4*Math.cos(x)-9e-4*Math.cos(y),e=38.3213+(13.17635815-14e-13*n)*n+3.561*Math.sin(r)+.1208*Math.sin(s)-.0642*Math.sin(t)+.0158*Math.sin(u)+.0252*Math.sin(.017453292519943295*(357.529+.9856003*n))-.0066*Math.sin(v)-.0047*Math.sin(w)-.0046*Math.sin(.017453292519943295*(276.617+.3287146*n))+.0028*Math.sin(.017453292519943295*(34.226+1.7484877*n))+.0052*Math.sin(x)+.004*Math.sin(.017453292519943295*(119.743+.0036096*n))+.0019*Math.sin(.017453292519943295*(239.961+.1643573*n))-.0044*Math.sin(y);break;case h.Mars:c=317.269202-.10927547*o+68e-6*Math.sin(.017453292519943295*(198.991226+19139.4819985*o))+238e-6*Math.sin(.017453292519943295*(226.292679+38280.8511281*o))+52e-6*Math.sin(.017453292519943295*(249.663391+57420.7251593*o))+9e-6*Math.sin(.017453292519943295*(266.18351+76560.636795*o))+.419057*Math.sin(.017453292519943295*(79.398797+.5042615*o)),d=54.432516-.05827105*o+51e-6*Math.cos(.017453292519943295*(122.433576+19139.9407476*o))+141e-6*Math.cos(.017453292519943295*(43.058401+38280.8753272*o))+31e-6*Math.cos(.017453292519943295*(57.663379+57420.7517205*o))+5e-6*Math.cos(.017453292519943295*(79.476401+76560.6495004*o))+1.591274*Math.cos(.017453292519943295*(166.325722+.5042615*o)),e=176.049863+350.891982443297*n+145e-6*Math.sin(.017453292519943295*(129.071773+19140.0328244*o))+157e-6*Math.sin(.017453292519943295*(36.352167+38281.0473591*o))+4e-5*Math.sin(.017453292519943295*(56.668646+57420.929536*o))+1e-6*Math.sin(.017453292519943295*(67.364003+76560.2552215*o))+1e-6*Math.sin(.017453292519943295*(104.79268+95700.4387578*o))+.584542*Math.sin(.017453292519943295*(95.391654+.5042615*o));break;case h.Jupiter:let z=.017453292519943295*(99.360714+4850.4046*o),A=.017453292519943295*(175.895369+1191.9605*o),B=.017453292519943295*(300.323162+262.5475*o),C=.017453292519943295*(114.012305+6070.2476*o),D=.017453292519943295*(49.511251+64.3*o);c=268.056595-.006499*o+117e-6*Math.sin(z)+938e-6*Math.sin(A)+.001432*Math.sin(B)+3e-5*Math.sin(C)+.00215*Math.sin(D),d=64.495303+.002413*o+5e-5*Math.cos(z)+404e-6*Math.cos(A)+617e-6*Math.cos(B)-13e-6*Math.cos(C)+926e-6*Math.cos(D),e=284.95+870.536*n;break;case h.Saturn:c=40.589-.036*o,d=83.537-.004*o,e=38.9+810.7939024*n;break;case h.Uranus:c=257.311,d=-15.175,e=203.81-501.1600928*n;break;case h.Neptune:let E=.017453292519943295*(357.85+52.316*o);c=299.36+.7*Math.sin(E),d=43.46-.51*Math.cos(E),e=249.978+541.1397757*n-.48*Math.sin(E);break;case h.Pluto:c=132.993,d=-6.163,e=302.695+56.3625225*n;break;default:throw`Invalid body: ${a}`}let F=.017453292519943295*d,G=.017453292519943295*c,H=Math.cos(F);return new aV(c/15,d,e,new as(H*Math.cos(G),H*Math.sin(G),Math.sin(F),m))}(h.Moon,c),e=a1(d.north,aW),f=(0,p.j)(d.spin),g=aX.set(0,0,1).cross(e).normalize().applyQuaternion(a_.setFromAxisAngle(e,f)).normalize(),j=aY.copy(e).cross(g).normalize();return b.makeBasis(g,j,e)},"p",0,function(a,b=new o.cE,c){let d=a0(a);return a4(h.Sun,d,b,c).applyMatrix4(a3(d,aZ))},"q",0,function(a,b=new o.cE,c){return a4(h.Sun,a0(a),b,c)},"r",0,bg,"s",0,bF,"t",0,bL,"u",0,bS,"v",0,bW,"w",0,a0],878519),a.s([],248597),a.s(["f",0,D],457040)},503000,209794,705728,406663,a=>{let b;var c=a.i(190072),d=a.i(408560);function e(a,b){if(!a)throw Error("Invariant failed")}var f=c;class g extends f.ld{constructor(){super(),this.boundingSphere=new f.L0,this.boundingSphere.set(new f.cE,1/0),this.setAttribute("position",new f.ki([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new f.ki([0,-1,0,1,2,1],2))}}class h extends f.cD{load(a,b,c,d){let g=new f.HY,h=new f.qJ(this.manager);return h.setPath(this.path),h.setRequestHeader(this.requestHeader),h.setWithCredentials(this.withCredentials),h.setResponseType("arraybuffer"),h.load(a,a=>{e(a instanceof ArrayBuffer),g.image.data=new Uint8Array(a),g.image.width=128,g.image.height=128,g.image.depth=64,g.type=f.Zi,g.format=f.Tr,g.minFilter=f.r8,g.magFilter=f.r8,g.wrapS=f.FP,g.wrapT=f.FP,g.wrapR=f.FP,g.needsUpdate=!0,b?.(g)},c,d),g}}a.s(["D",0,"https://media.githubusercontent.com/media/takram-design-engineering/three-geospatial/9627216cc50057994c98a2118f3c4a23765d43b9/packages/core/assets/stbn.bin","Q",0,g,"S",0,h,"a",0,64,"b",0,128,"c",0,128],209794);let i=new c.cE;function j(a,b,d=new c.cE,e){let{x:f,y:g,z:h}=a,k=b.x,l=b.y,m=b.z,n=f*f*k,o=g*g*l,p=h*h*m,q=n+o+p,r=Math.sqrt(1/q);if(!Number.isFinite(r))return;let s=i.copy(a).multiplyScalar(r);if(q<(e?.centerTolerance??.1))return d.copy(s);let t=s.multiply(b).multiplyScalar(2),u=(1-r)*a.length()/(t.length()/2),v=0,w,x,y,z;do{u-=v,w=1/(1+u*k),x=1/(1+u*l),y=1/(1+u*m);let a=w*w,b=x*x,c=y*y,d=a*w,e=b*x,f=c*y;v=-((z=n*a+o*b+p*c-1)/((n*d*k+o*e*l+p*f*m)*2))}while(Math.abs(z)>1e-12)return d.set(f*w,g*x,h*y)}let k=new c.cE,l=new c.cE,m=new c.cE,n=class{constructor(a,b,d){this.radii=new c.cE(a,b,d)}get minimumRadius(){return Math.min(this.radii.x,this.radii.y,this.radii.z)}get maximumRadius(){return Math.max(this.radii.x,this.radii.y,this.radii.z)}get flattening(){return 1-this.minimumRadius/this.maximumRadius}get eccentricity(){return Math.sqrt(this.eccentricitySquared)}get eccentricitySquared(){let a=this.maximumRadius**2;return(a-this.minimumRadius**2)/a}reciprocalRadii(a=new c.cE){let{x:b,y:d,z:e}=this.radii;return a.set(1/b,1/d,1/e)}reciprocalRadiiSquared(a=new c.cE){let{x:b,y:d,z:e}=this.radii;return a.set(1/b**2,1/d**2,1/e**2)}projectOnSurface(a,b=new c.cE,d){return j(a,this.reciprocalRadiiSquared(),b,d)}getSurfaceNormal(a,b=new c.cE){return b.multiplyVectors(this.reciprocalRadiiSquared(k),a).normalize()}getEastNorthUpVectors(a,b=new c.cE,d=new c.cE,e=new c.cE){this.getSurfaceNormal(a,e),b.set(-a.y,a.x,0).normalize(),d.crossVectors(e,b).normalize()}getEastNorthUpFrame(a,b=new c.nd){return this.getEastNorthUpVectors(a,k,l,m),b.makeBasis(k,l,m).setPosition(a)}getNorthUpEastFrame(a,b=new c.nd){return this.getEastNorthUpVectors(a,k,l,m),b.makeBasis(l,m,k).setPosition(a)}getIntersection(a,b=new c.cE){let d=this.reciprocalRadii(k),e=l.copy(d).multiply(a.origin),f=m.copy(d).multiply(a.direction),g=e.lengthSq(),h=f.lengthSq(),i=e.dot(f),j=i**2-h*(g-1);if(1===g)return b.copy(a.origin);if(g>1){if(i>=0||j<0)return;let c=Math.sqrt(j);return a.at(Math.min((-i-c)/h,(-i+c)/h),b)}if(g<1){let c=Math.sqrt(i**2-h*(g-1));return a.at((-i+c)/h,b)}if(i<0)return a.at(-i/h,b)}getOsculatingSphereCenter(a,b,d=new c.cE){e(this.radii.x===this.radii.y);let f=this.radii.x**2,g=this.radii.z**2,h=k.set(a.x/f,a.y/f,a.z/g).normalize();return d.copy(h.multiplyScalar(-b).add(a))}getNormalAtHorizon(a,b,d=new c.cE){e(this.radii.x===this.radii.y);let f=this.radii.x**2,g=this.radii.z**2,h=(a.x*b.x+a.y*b.y)/f+a.z*b.z/g;h/=(a.x**2+a.y**2)/f+a.z**2/g;let i=k.copy(b).multiplyScalar(-h).add(a);return d.set(i.x/f,i.y/f,i.z/g).normalize()}};n.WGS84=new n(6378137,6378137,6356752.314245179),c.ld;let o=new c.cE,p=new c.cE,q=class a{constructor(a=0,b=0,c=0){this.longitude=a,this.latitude=b,this.height=c}set(a,b,c){return this.longitude=a,this.latitude=b,null!=c&&(this.height=c),this}clone(){return new a(this.longitude,this.latitude,this.height)}copy(a){return this.longitude=a.longitude,this.latitude=a.latitude,this.height=a.height,this}equals(a){return a.longitude===this.longitude&&a.latitude===this.latitude&&a.height===this.height}setLongitude(a){return this.longitude=a,this}setLatitude(a){return this.latitude=a,this}setHeight(a){return this.height=a,this}normalize(){return this.longitude<a.MIN_LONGITUDE&&(this.longitude+=2*Math.PI),this}setFromECEF(a,b){let c=(b?.ellipsoid??n.WGS84).reciprocalRadiiSquared(o),d=j(a,c,p,b);if(null==d)throw Error(`Could not project position to ellipsoid surface: ${a.toArray()}`);let e=o.multiplyVectors(d,c).normalize();this.longitude=Math.atan2(e.y,e.x),this.latitude=Math.asin(e.z);let f=o.subVectors(a,d);return this.height=Math.sign(f.dot(a))*f.length(),this}toECEF(a=new c.cE,b){let d=b?.ellipsoid??n.WGS84,e=o.multiplyVectors(d.radii,d.radii),f=Math.cos(this.latitude),g=p.set(f*Math.cos(this.longitude),f*Math.sin(this.longitude),Math.sin(this.latitude)).normalize();return a.multiplyVectors(e,g),a.divideScalar(Math.sqrt(g.dot(a))).add(g.multiplyScalar(this.height))}fromArray(a,b=0){return this.longitude=a[b],this.latitude=a[b+1],this.height=a[b+2],this}toArray(a=[],b=0){return a[b]=this.longitude,a[b+1]=this.latitude,a[b+2]=this.height,a}*[Symbol.iterator](){yield this.longitude,yield this.latitude,yield this.height}};q.MIN_LONGITUDE=-Math.PI,q.MAX_LONGITUDE=Math.PI,q.MIN_LATITUDE=-Math.PI/2,q.MAX_LATITUDE=Math.PI/2;var r=c,s=a.i(324263);class t extends r.Iq{constructor(a){super(a),this.type=r.HN,this.outputFormat=r.W1,this.part=0}parse(a){let b=null,c=null,d={l:0,c:0,lc:0};function e(a,b,c,e,f){for(;c<a;)b=b<<8|L(e,f),c+=8;d.l=b>>(c-=a)&(1<<a)-1,d.c=b,d.lc=c}let f=Array(59),g={c:0,lc:0};function h(a,b,c,d){a=a<<8|L(c,d),b+=8,g.c=a,g.lc=b}let i={c:0,lc:0};function j(a,b,c,d,e,f,j,k,l){if(a==b){d<8&&(h(c,d,e,f),c=g.c,d=g.lc);let a=c>>(d-=8);if(a=new Uint8Array([a])[0],k.value+a>l)return!1;let b=j[k.value-1];for(;a-- >0;)j[k.value++]=b}else{if(!(k.value<l))return!1;j[k.value++]=a}i.c=c,i.lc=d}function k(a){let b=65535&a;return b>32767?b-65536:b}let l={a:0,b:0};function m(a,b){let c=k(a),d=k(b),e=c+(1&d)+(d>>1),f=e-d;l.a=e,l.b=f}function n(a,b){let c=65535&b,d=(65535&a)-(c>>1)&65535;l.a=c+d-32768&65535,l.b=d}function o(a,b,c,k,l,m){let n=c.value,o=K(b,c),p=K(b,c);c.value+=4;let q=K(b,c);if(c.value+=4,o<0||o>=65537||p<0||p>=65537)throw Error("THREE.EXRLoader: Something wrong with HUF_ENCSIZE");let r=Array(65537),s=Array(16384);for(let a=0;a<16384;a++)s[a]={},s[a].len=0,s[a].lit=0,s[a].p=null;let t=k-(c.value-n);if(!function(a,b,c,g,h,i){let j=0,k=0;for(;g<=h;g++){if(b.value-b.value>c)return!1;e(6,j,k,a,b);let f=d.l;if(j=d.c,k=d.lc,i[g]=f,63==f){if(b.value-b.value>c)throw Error("THREE.EXRLoader: Something wrong with hufUnpackEncTable");e(8,j,k,a,b);let f=d.l+6;if(j=d.c,k=d.lc,g+f>h+1)throw Error("THREE.EXRLoader: Something wrong with hufUnpackEncTable");for(;f--;)i[g++]=0;g--}else if(f>=59){let a=f-59+2;if(g+a>h+1)throw Error("THREE.EXRLoader: Something wrong with hufUnpackEncTable");for(;a--;)i[g++]=0;g--}}!function(a){for(let a=0;a<=58;++a)f[a]=0;for(let b=0;b<65537;++b)f[a[b]]+=1;let b=0;for(let a=58;a>0;--a){let c=b+f[a]>>1;f[a]=b,b=c}for(let b=0;b<65537;++b){let c=a[b];c>0&&(a[b]=c|f[c]++<<6)}}(i)}(a,c,t,o,p,r),q>8*(k-(c.value-n)))throw Error("THREE.EXRLoader: Something wrong with hufUncompress");!function(a,b,c,d){for(;b<=c;b++){let c=a[b]>>6,e=63&a[b];if(c>>e)throw Error("THREE.EXRLoader: Invalid table entry");if(e>14){let a=d[c>>e-14];if(a.len)throw Error("THREE.EXRLoader: Invalid table entry");if(a.lit++,a.p){let b=a.p;a.p=Array(a.lit);for(let c=0;c<a.lit-1;++c)a.p[c]=b[c]}else a.p=[,];a.p[a.lit-1]=b}else if(e){let a=0;for(let f=1<<14-e;f>0;f--){let f=d[(c<<14-e)+a];if(f.len||f.p)throw Error("THREE.EXRLoader: Invalid table entry");f.len=e,f.lit=b,a++}}}}(r,o,p,s),function(a,b,c,d,e,f,k,l,m){let n=0,o=0,p=Math.trunc(d.value+(e+7)/8);for(;d.value<p;)for(h(n,o,c,d),n=g.c,o=g.lc;o>=14;){let e=b[n>>o-14&16383];if(e.len)o-=e.len,j(e.lit,f,n,o,c,d,l,m,k),n=i.c,o=i.lc;else{let b;if(!e.p)throw Error("THREE.EXRLoader: hufDecode issues");for(b=0;b<e.lit;b++){let q=63&a[e.p[b]];for(;o<q&&d.value<p;)h(n,o,c,d),n=g.c,o=g.lc;if(o>=q&&a[e.p[b]]>>6==(n>>o-q&(1<<q)-1)){o-=q,j(e.p[b],f,n,o,c,d,l,m,k),n=i.c,o=i.lc;break}}if(b==e.lit)throw Error("THREE.EXRLoader: hufDecode issues")}}let q=8-e&7;for(n>>=q,o-=q;o>0;){let a=b[n<<14-o&16383];if(a.len)o-=a.len,j(a.lit,f,n,o,c,d,l,m,k),n=i.c,o=i.lc;else throw Error("THREE.EXRLoader: hufDecode issues")}}(r,s,a,c,q,p,m,l,{value:0})}function p(a){for(let b=1;b<a.length;b++){let c=a[b-1]+a[b]-128;a[b]=c}}function q(a,b){let c=0,d=Math.floor((a.length+1)/2),e=0,f=a.length-1;for(;!(e>f)&&(b[e++]=a[c++],!(e>f));){;b[e++]=a[d++]}}function t(a){let b=a.byteLength,c=[],d=0,e=new DataView(a);for(;b>0;){let a=e.getInt8(d++);if(a<0){let f=-a;b-=f+1;for(let a=0;a<f;a++)c.push(e.getUint8(d++))}else{b-=2;let f=e.getUint8(d++);for(let b=0;b<a+1;b++)c.push(f)}}return c}function u(a,b,c){let d,e=1;for(;e<64;)65280==(d=b[a.value])?e=64:d>>8==255?e+=255&d:(c[e]=d,e++),a.value++}function v(a,b){b[0]=r.km.fromHalfFloat(a[0]),b[1]=r.km.fromHalfFloat(a[1]),b[2]=r.km.fromHalfFloat(a[5]),b[3]=r.km.fromHalfFloat(a[6]),b[4]=r.km.fromHalfFloat(a[14]),b[5]=r.km.fromHalfFloat(a[15]),b[6]=r.km.fromHalfFloat(a[27]),b[7]=r.km.fromHalfFloat(a[28]),b[8]=r.km.fromHalfFloat(a[2]),b[9]=r.km.fromHalfFloat(a[4]),b[10]=r.km.fromHalfFloat(a[7]),b[11]=r.km.fromHalfFloat(a[13]),b[12]=r.km.fromHalfFloat(a[16]),b[13]=r.km.fromHalfFloat(a[26]),b[14]=r.km.fromHalfFloat(a[29]),b[15]=r.km.fromHalfFloat(a[42]),b[16]=r.km.fromHalfFloat(a[3]),b[17]=r.km.fromHalfFloat(a[8]),b[18]=r.km.fromHalfFloat(a[12]),b[19]=r.km.fromHalfFloat(a[17]),b[20]=r.km.fromHalfFloat(a[25]),b[21]=r.km.fromHalfFloat(a[30]),b[22]=r.km.fromHalfFloat(a[41]),b[23]=r.km.fromHalfFloat(a[43]),b[24]=r.km.fromHalfFloat(a[9]),b[25]=r.km.fromHalfFloat(a[11]),b[26]=r.km.fromHalfFloat(a[18]),b[27]=r.km.fromHalfFloat(a[24]),b[28]=r.km.fromHalfFloat(a[31]),b[29]=r.km.fromHalfFloat(a[40]),b[30]=r.km.fromHalfFloat(a[44]),b[31]=r.km.fromHalfFloat(a[53]),b[32]=r.km.fromHalfFloat(a[10]),b[33]=r.km.fromHalfFloat(a[19]),b[34]=r.km.fromHalfFloat(a[23]),b[35]=r.km.fromHalfFloat(a[32]),b[36]=r.km.fromHalfFloat(a[39]),b[37]=r.km.fromHalfFloat(a[45]),b[38]=r.km.fromHalfFloat(a[52]),b[39]=r.km.fromHalfFloat(a[54]),b[40]=r.km.fromHalfFloat(a[20]),b[41]=r.km.fromHalfFloat(a[22]),b[42]=r.km.fromHalfFloat(a[33]),b[43]=r.km.fromHalfFloat(a[38]),b[44]=r.km.fromHalfFloat(a[46]),b[45]=r.km.fromHalfFloat(a[51]),b[46]=r.km.fromHalfFloat(a[55]),b[47]=r.km.fromHalfFloat(a[60]),b[48]=r.km.fromHalfFloat(a[21]),b[49]=r.km.fromHalfFloat(a[34]),b[50]=r.km.fromHalfFloat(a[37]),b[51]=r.km.fromHalfFloat(a[47]),b[52]=r.km.fromHalfFloat(a[50]),b[53]=r.km.fromHalfFloat(a[56]),b[54]=r.km.fromHalfFloat(a[59]),b[55]=r.km.fromHalfFloat(a[61]),b[56]=r.km.fromHalfFloat(a[35]),b[57]=r.km.fromHalfFloat(a[36]),b[58]=r.km.fromHalfFloat(a[48]),b[59]=r.km.fromHalfFloat(a[49]),b[60]=r.km.fromHalfFloat(a[57]),b[61]=r.km.fromHalfFloat(a[58]),b[62]=r.km.fromHalfFloat(a[62]),b[63]=r.km.fromHalfFloat(a[63])}function w(a){let b=.5*Math.cos(3*3.14159/16),c=.5*Math.cos(3*3.14159/8),d=[,,,,],e=[,,,,],f=[,,,,],g=[,,,,];for(let h=0;h<8;++h){let i=8*h;d[0]=.4619398297234211*a[i+2],d[1]=c*a[i+2],d[2]=.4619398297234211*a[i+6],d[3]=c*a[i+6],e[0]=.4903926563794112*a[i+1]+b*a[i+3]+.2777854612564676*a[i+5]+.09754573032714427*a[i+7],e[1]=b*a[i+1]-.09754573032714427*a[i+3]-.4903926563794112*a[i+5]-.2777854612564676*a[i+7],e[2]=.2777854612564676*a[i+1]-.4903926563794112*a[i+3]+.09754573032714427*a[i+5]+b*a[i+7],e[3]=.09754573032714427*a[i+1]-.2777854612564676*a[i+3]+b*a[i+5]-.4903926563794112*a[i+7],f[0]=.35355362513961314*(a[i+0]+a[i+4]),f[3]=.35355362513961314*(a[i+0]-a[i+4]),f[1]=d[0]+d[3],f[2]=d[1]-d[2],g[0]=f[0]+f[1],g[1]=f[3]+f[2],g[2]=f[3]-f[2],g[3]=f[0]-f[1],a[i+0]=g[0]+e[0],a[i+1]=g[1]+e[1],a[i+2]=g[2]+e[2],a[i+3]=g[3]+e[3],a[i+4]=g[3]-e[3],a[i+5]=g[2]-e[2],a[i+6]=g[1]-e[1],a[i+7]=g[0]-e[0]}for(let h=0;h<8;++h)d[0]=.4619398297234211*a[16+h],d[1]=c*a[16+h],d[2]=.4619398297234211*a[48+h],d[3]=c*a[48+h],e[0]=.4903926563794112*a[8+h]+b*a[24+h]+.2777854612564676*a[40+h]+.09754573032714427*a[56+h],e[1]=b*a[8+h]-.09754573032714427*a[24+h]-.4903926563794112*a[40+h]-.2777854612564676*a[56+h],e[2]=.2777854612564676*a[8+h]-.4903926563794112*a[24+h]+.09754573032714427*a[40+h]+b*a[56+h],e[3]=.09754573032714427*a[8+h]-.2777854612564676*a[24+h]+b*a[40+h]-.4903926563794112*a[56+h],f[0]=.35355362513961314*(a[h]+a[32+h]),f[3]=.35355362513961314*(a[h]-a[32+h]),f[1]=d[0]+d[3],f[2]=d[1]-d[2],g[0]=f[0]+f[1],g[1]=f[3]+f[2],g[2]=f[3]-f[2],g[3]=f[0]-f[1],a[0+h]=g[0]+e[0],a[8+h]=g[1]+e[1],a[16+h]=g[2]+e[2],a[24+h]=g[3]+e[3],a[32+h]=g[3]-e[3],a[40+h]=g[2]-e[2],a[48+h]=g[1]-e[1],a[56+h]=g[0]-e[0]}let x=new Float32Array(1),y=new Uint32Array(x.buffer);function z(a){x[0]=a;let b=y[0],c=b>>>16&32768,d=0x7fffffff&b;return d>=0x47800000?c|(d>0x7f800000?32256:31744):d<0x38800000?(x[0]=Math.abs(a)+.5,c|y[0]-0x3f000000):c|d+4095+(d>>>13&1)-0x38000000>>>13}function A(a,b,d){if(null===c){c=new Uint16Array(65536);for(let a=1;a<65536;++a){if((31744&a)==31744)continue;let b=r.km.fromHalfFloat(a),d=Math.abs(b),e=d<=1?Math.pow(d,2.2):Math.pow(9.025013291561939,d-1);c[a]=z(b<0?-e:e)}}for(let e=0;e<64;++e)b[d+e]=c[z(a[e])]}function B(a){return new DataView(a.array.buffer,a.offset.value,a.size)}function C(a){let b=new Uint8Array(t(a.viewer.buffer.slice(a.offset.value,a.offset.value+a.size))),c=new Uint8Array(b.length);return p(b),q(b,c),new DataView(c.buffer)}function D(a){let b=a.array.slice(a.offset.value,a.offset.value+a.size),c=(0,s.unzlibSync)(b),d=new Uint8Array(c.length);return p(c),q(c,d),new DataView(d.buffer)}function E(a){let b=a.viewer,c={value:a.offset.value},d=new Uint16Array(a.columns*a.lines*(a.inputChannels.length*a.type)),e=new Uint8Array(8192),f=0,g=Array(a.inputChannels.length);for(let b=0,c=a.inputChannels.length;b<c;b++)g[b]={},g[b].start=f,g[b].end=g[b].start,g[b].nx=a.columns,g[b].ny=a.lines,g[b].size=a.type,f+=g[b].nx*g[b].ny*g[b].size;let h=Q(b,c),i=Q(b,c);if(i>=8192)throw Error("THREE.EXRLoader: Something is wrong with PIZ_COMPRESSION BITMAP_SIZE");if(h<=i)for(let a=0;a<i-h+1;a++)e[a+h]=M(b,c);let j=new Uint16Array(65536),k=function(a,b){let c=0;for(let d=0;d<65536;++d)(0==d||a[d>>3]&1<<(7&d))&&(b[c++]=d);let d=c-1;for(;c<65536;)b[c++]=0;return d}(e,j),p=K(b,c);o(a.array,b,c,p,d,f);for(let b=0;b<a.inputChannels.length;++b){let a=g[b];for(let c=0;c<g[b].size;++c)!function(a,b,c,d,e,f,g){let h,i,j=g<16384,k=c>e?e:c,o=1;for(;o<=k;)o<<=1;for(o>>=1,h=o,o>>=1;o>=1;){let g,k,p,q,r=(i=0)+f*(e-h),s=f*o,t=f*h,u=d*o,v=d*h;for(;i<=r;i+=t){let e=i,f=i+d*(c-h);for(;e<=f;e+=v){let c=e+u,d=e+s,f=d+u;j?(m(a[e+b],a[d+b]),g=l.a,p=l.b,m(a[c+b],a[f+b]),k=l.a,q=l.b,m(g,k),a[e+b]=l.a,a[c+b]=l.b,m(p,q)):(n(a[e+b],a[d+b]),g=l.a,p=l.b,n(a[c+b],a[f+b]),k=l.a,q=l.b,n(g,k),a[e+b]=l.a,a[c+b]=l.b,n(p,q)),a[d+b]=l.a,a[f+b]=l.b}if(c&o){let c=e+s;j?m(a[e+b],a[c+b]):n(a[e+b],a[c+b]),g=l.a,a[c+b]=l.b,a[e+b]=g}}if(e&o){let e=i,f=i+d*(c-h);for(;e<=f;e+=v){let c=e+u;j?m(a[e+b],a[c+b]):n(a[e+b],a[c+b]),g=l.a,a[c+b]=l.b,a[e+b]=g}}h=o,o>>=1}}(d,a.start+c,a.nx,a.size,a.ny,a.nx*a.size,k)}var q=f;for(let a=0;a<q;++a)d[a]=j[d[a]];let r=0,s=new Uint8Array(d.buffer.byteLength);for(let b=0;b<a.lines;b++)for(let b=0;b<a.inputChannels.length;b++){let a=g[b],c=a.nx*a.size,e=new Uint8Array(d.buffer,2*a.end,2*c);s.set(e,r),r+=2*c,a.end+=c}return new DataView(s.buffer)}function F(a){let b=a.array.slice(a.offset.value,a.offset.value+a.size),c=(0,s.unzlibSync)(b),d=new DataView(new ArrayBuffer(a.inputChannels.length*a.lines*a.columns*a.totalBytes)),e=0,f=0,g=[,,,,];for(let b=0;b<a.lines;b++)for(let b=0;b<a.inputChannels.length;b++){let h=0;switch(a.inputChannels[b].pixelType){case 1:g[0]=e,g[1]=g[0]+a.columns,e=g[1]+a.columns;for(let b=0;b<a.columns;++b)h+=c[g[0]++]<<8|c[g[1]++],d.setUint16(f,h,!0),f+=2;break;case 2:g[0]=e,g[1]=g[0]+a.columns,g[2]=g[1]+a.columns,e=g[2]+a.columns;for(let b=0;b<a.columns;++b)h+=c[g[0]++]<<24|c[g[1]++]<<16|c[g[2]++]<<8,d.setUint32(f,h,!0),f+=4}}return d}function G(a){let c=a.array,d=a.offset.value,e=a.columns,f=a.lines,g=a.inputChannels,h=a.totalBytes,i="B44A_COMPRESSION"===ac.compression,j=new Uint8Array(f*e*h),k=new Uint16Array(16),l=0;for(let a=0;a<g.length;a++){let m=g[a],n=2*m.pixelType,o=Math.ceil(e/m.xSampling),p=Math.ceil(f/m.ySampling),q=1===m.xSampling&&1===m.ySampling;if(1!==m.pixelType){for(let a=0;a<p;a++)if(q){let b=a*e*h+l*e;for(let a=0;a<o*n;a++)j[b+a]=c[d++]}else d+=o*n;l+=n;continue}let s=Math.ceil(o/4),t=Math.ceil(p/4);for(let a=0;a<t;a++)for(let g=0;g<s;g++){if(i&&c[d+2]>=52){let a=c[d]<<8|c[d+1],b=32768&a?32767&a:65535&~a;k.fill(b),d+=3}else{let a=c[d]<<8|c[d+1],b=c[d+2]>>2,e=32<<b,f=a+((c[d+2]<<4|c[d+3]>>4)&63)*(1<<b)-e&65535,g=f+((c[d+3]<<2|c[d+4]>>6)&63)*(1<<b)-e&65535,h=g+(63&c[d+4])*(1<<b)-e&65535,i=a+(c[d+5]>>2&63)*(1<<b)-e&65535,j=f+((c[d+5]<<4|c[d+6]>>4)&63)*(1<<b)-e&65535,l=g+((c[d+6]<<2|c[d+7]>>6)&63)*(1<<b)-e&65535,m=h+(63&c[d+7])*(1<<b)-e&65535,n=i+(c[d+8]>>2&63)*(1<<b)-e&65535,o=j+((c[d+8]<<4|c[d+9]>>4)&63)*(1<<b)-e&65535,p=l+((c[d+9]<<2|c[d+10]>>6)&63)*(1<<b)-e&65535,q=m+(63&c[d+10])*(1<<b)-e&65535,r=n+(c[d+11]>>2&63)*(1<<b)-e&65535,s=o+((c[d+11]<<4|c[d+12]>>4)&63)*(1<<b)-e&65535,t=p+((c[d+12]<<2|c[d+13]>>6)&63)*(1<<b)-e&65535,u=q+(63&c[d+13])*(1<<b)-e&65535,v=[a,i,n,r,f,j,o,s,g,l,p,t,h,m,q,u];for(let a=0;a<16;a++)k[a]=32768&v[a]?32767&v[a]:65535&~v[a];d+=14}if(m.pLinear){if(null===b){b=new Uint16Array(65536);for(let a=0;a<65536;a++)if((31744&a)==31744||a>32768)b[a]=0;else{let c=r.km.fromHalfFloat(a);b[a]=c<=0?0:r.km.toHalfFloat(8*Math.log(c))}}for(let a=0;a<16;a++)k[a]=b[k[a]]}for(let b=0;b<4;b++){let c=4*a+b;if(!(c>=p))for(let a=0;a<4;a++){let d=4*g+a;if(d>=o)continue;let i=k[4*b+a];for(let a=0;a<m.ySampling;a++){let b=c*m.ySampling+a;if(!(b>=f))for(let a=0;a<m.xSampling;a++){let c=d*m.xSampling+a;if(c>=e)continue;let f=b*e*h+l*e+2*c;j[f]=255&i,j[f+1]=i>>8&255}}}}}l+=2}return new DataView(j.buffer)}function H(a){let b,c,d,e=a.viewer,f={value:a.offset.value},g=new Uint8Array(a.columns*a.lines*(a.inputChannels.length*a.type*2)),h={version:N(e,f),unknownUncompressedSize:N(e,f),unknownCompressedSize:N(e,f),acCompressedSize:N(e,f),dcCompressedSize:N(e,f),rleCompressedSize:N(e,f),rleUncompressedSize:N(e,f),rleRawSize:N(e,f),totalAcUncompressedCount:N(e,f),totalDcUncompressedCount:N(e,f),acCompression:N(e,f)};if(h.version<2)throw Error("THREE.EXRLoader: "+ac.compression+" version "+h.version+" is unsupported");let i=[],j=Q(e,f)-2;for(;j>0;){let a=I(e.buffer,f),b=M(e,f),c=b>>2&3,d=new Int8Array([(b>>4)-1])[0],g=M(e,f);i.push({name:a,index:d,type:g,compression:c}),j-=a.length+3}let k=ac.channels,l=Array(a.inputChannels.length);for(let b=0;b<a.inputChannels.length;++b){let c=l[b]={},d=k[b];c.name=d.name,c.compression=0,c.decoded=!1,c.type=d.pixelType,c.pLinear=d.pLinear,c.width=a.columns,c.height=a.lines}let m={idx:[,,,]};for(let b=0;b<a.inputChannels.length;++b){let a=l[b],c=a.name.lastIndexOf("."),d=c>=0?a.name.substring(c+1):a.name;for(let c=0;c<i.length;++c){let e=i[c];d===e.name&&a.type===e.type&&(a.compression=e.compression,e.index>=0&&(m.idx[e.index]=b),a.offset=b)}}if(h.acCompressedSize>0)switch(h.acCompression){case 0:b=new Uint16Array(h.totalAcUncompressedCount),o(a.array,e,f,h.acCompressedSize,b,h.totalAcUncompressedCount);break;case 1:let n=a.array.slice(f.value,f.value+h.totalAcUncompressedCount);b=new Uint16Array((0,s.unzlibSync)(n).buffer),f.value+=h.totalAcUncompressedCount}if(h.dcCompressedSize>0&&(c=new Uint16Array(D({array:a.array,offset:f,size:h.dcCompressedSize}).buffer),f.value+=h.dcCompressedSize),h.rleRawSize>0){let b=a.array.slice(f.value,f.value+h.rleCompressedSize);d=t((0,s.unzlibSync)(b).buffer),f.value+=h.rleCompressedSize}let p=0,q=Array(l.length);for(let a=0;a<q.length;++a)q[a]=[];for(let b=0;b<a.lines;++b)for(let b=0;b<l.length;++b)q[b].push(p),p+=l[b].width*a.type*2;void 0!==m.idx[0]&&l[m.idx[0]]&&function(a,b,c,d,e,f){let g=new DataView(f.buffer),h=c[a.idx[0]].width,i=c[a.idx[0]].height,j=Math.floor(h/8),k=Math.ceil(h/8),l=Math.ceil(i/8),m=h-(k-1)*8,n=i-(l-1)*8,o={value:0},p=[,,,],q=[,,,],s=[,,,],t=[,,,],x=[,,,];for(let c=0;c<3;++c)x[c]=b[a.idx[c]],p[c]=c<1?0:p[c-1]+k*l,q[c]=new Float32Array(64),s[c]=new Uint16Array(64),t[c]=new Uint16Array(64*k);for(let b=0;b<l;++b){let f=8;b==l-1&&(f=n);let h=8;for(let a=0;a<k;++a){a==k-1&&(h=m);for(let a=0;a<3;++a)s[a].fill(0),s[a][0]=e[p[a]++],u(o,d,s[a]),v(s[a],q[a]),w(q[a]);var y=q;for(let a=0;a<64;++a){let b=y[0][a],c=y[1][a],d=y[2][a];y[0][a]=b+1.5747*d,y[1][a]=b-.1873*c-.4682*d,y[2][a]=b+1.8556*c}for(let b=0;b<3;++b)A(q[b],t[b],64*a)}let i=0;for(let d=0;d<3;++d){let e=c[a.idx[d]].type;for(let a=8*b;a<8*b+f;++a){i=x[d][a];for(let b=0;b<j;++b){let c=64*b+(7&a)*8;g.setUint16(i+0*e,t[d][c+0],!0),g.setUint16(i+2*e,t[d][c+1],!0),g.setUint16(i+4*e,t[d][c+2],!0),g.setUint16(i+6*e,t[d][c+3],!0),g.setUint16(i+8*e,t[d][c+4],!0),g.setUint16(i+10*e,t[d][c+5],!0),g.setUint16(i+12*e,t[d][c+6],!0),g.setUint16(i+14*e,t[d][c+7],!0),i+=16*e}}if(j!=k)for(let a=8*b;a<8*b+f;++a){let b=x[d][a]+8*j*2*e,c=64*j+(7&a)*8;for(let a=0;a<h;++a)g.setUint16(b+2*a*e,t[d][c+a],!0)}}}let z=new Uint16Array(h);g=new DataView(f.buffer);for(let b=0;b<3;++b){c[a.idx[b]].decoded=!0;let d=c[a.idx[b]].type;if(2==c[b].type)for(let a=0;a<i;++a){let c=x[b][a];for(let a=0;a<h;++a)z[a]=g.getUint16(c+2*a*d,!0);for(let a=0;a<h;++a)g.setFloat32(c+2*a*d,r.km.fromHalfFloat(z[a]),!0)}}}(m,q,l,b,c,g);for(let e=0;e<l.length;++e){let f=l[e];if(!f.decoded)switch(f.compression){case 2:let h=0,i=0;for(let b=0;b<a.lines;++b){let a=q[e][h];for(let b=0;b<f.width;++b){for(let b=0;b<2*f.type;++b)g[a++]=d[i+b*f.width*f.height];i++}h++}break;case 1:!function(a,b,c,d,e,f){let g=new DataView(f.buffer),h=c[a],i=h.width,j=h.height,k=Math.ceil(i/8),l=Math.ceil(j/8),m=Math.floor(i/8),n=i-(k-1)*8,o=j-(l-1)*8,p={value:0},q=0,r=new Float32Array(64),s=new Uint16Array(64),t=new Uint16Array(64*k);for(let c=0;c<l;++c){let f=8;c==l-1&&(f=o);for(let a=0;a<k;++a)s.fill(0),s[0]=e[q++],u(p,d,s),v(s,r),w(r),A(r,t,64*a);for(let d=8*c;d<8*c+f;++d){let c=b[a][d];for(let a=0;a<m;++a){let b=64*a+(7&d)*8;for(let a=0;a<8;++a)g.setUint16(c+2*a*h.type,t[b+a],!0);c+=16*h.type}if(k!=m){let a=64*m+(7&d)*8;for(let b=0;b<n;++b)g.setUint16(c+2*b*h.type,t[a+b],!0)}}}h.decoded=!0}(e,q,l,b,c,g);break;default:throw Error("THREE.EXRLoader: unsupported channel compression")}}return new DataView(g.buffer)}function I(a,b){let c=new Uint8Array(a),d=0;for(;0!=c[b.value+d];)d+=1;let e=new TextDecoder().decode(c.slice(b.value,b.value+d));return b.value=b.value+d+1,e}function J(a,b){let c=a.getInt32(b.value,!0);return b.value=b.value+4,c}function K(a,b){let c=a.getUint32(b.value,!0);return b.value=b.value+4,c}function L(a,b){let c=a[b.value];return b.value=b.value+1,c}function M(a,b){let c=a.getUint8(b.value);return b.value=b.value+1,c}let N=function(a,b){let c=Number(a.getBigInt64(b.value,!0));return b.value+=8,c};function O(a,b){let c=a.getFloat32(b.value,!0);return b.value+=4,c}function P(a,b){return r.km.toHalfFloat(O(a,b))}function Q(a,b){let c=a.getUint16(b.value,!0);return b.value+=2,c}function R(a,b){return r.km.fromHalfFloat(Q(a,b))}function S(a,b,c,d){let e=Array(a);for(let f=0;f<a;f++){let a=1<<f,g=b/a|0;"ROUND_UP"==d&&g*a<b&&(g+=1);let h=Math.max(g,1);e[f]=(h+c-1)/c|0}return e}function T(){let a=this.offset,b={value:0};for(let c=0;c<this.tileCount;c++){let c=J(this.viewer,a),d=J(this.viewer,a);a.value+=8,this.size=K(this.viewer,a);let e=c*this.blockWidth,f=d*this.blockHeight;this.columns=e+this.blockWidth>this.width?this.width-e:this.blockWidth,this.lines=f+this.blockHeight>this.height?this.height-f:this.blockHeight;let g=this.columns*this.totalBytes,h=this.size<this.lines*g?this.uncompress(this):B(this);a.value+=this.size;for(let a=0;a<this.lines;a++){let c=a*this.columns*this.totalBytes;for(let d=0;d<this.inputChannels.length;d++){let g=ac.channels[d].name,i=this.channelByteOffsets[g]*this.columns,j=this.decodeChannels[g];if(void 0===j)continue;b.value=c+i;let k=(this.height-(1+f+a))*this.outLineWidth;for(let a=0;a<this.columns;a++){let c=k+(a+e)*this.outputChannels+j;this.byteArray[c]=this.getter(h,b)}}}}}function U(){let a=this.offset,b={value:0};for(let c=0;c<this.height/this.blockHeight;c++){let c=J(this.viewer,a)-ac.dataWindow.yMin;this.size=K(this.viewer,a),this.lines=c+this.blockHeight>this.height?this.height-c:this.blockHeight;let d=this.columns*this.totalBytes,e=this.size<this.lines*d?this.uncompress(this):B(this);a.value+=this.size;for(let a=0;a<this.lines;a++){let f=c+a,g=a*d,h=(this.height-1-f)*this.outLineWidth;for(let a=0;a<this.inputChannels.length;a++){let c=ac.channels[a].name,d=this.channelByteOffsets[c]*this.columns,f=this.decodeChannels[c];if(void 0!==f){b.value=g+d;for(let a=0;a<this.columns;a++){let c=h+a*this.outputChannels+f;this.byteArray[c]=this.getter(e,b)}}}}}}function V(){let a=this.chunkOffsets,b={value:0};for(let c=0;c<a.length;c++){let d={value:a[c]};d.value+=4;let e=J(this.viewer,d)-ac.dataWindow.yMin;this.size=K(this.viewer,d),this.lines=e+this.blockHeight>this.height?this.height-e:this.blockHeight;let f=this.columns*this.totalBytes,g=this.size<this.lines*f,h=this.offset;this.offset=d;let i=g?this.uncompress(this):B(this);this.offset=h;for(let a=0;a<this.lines;a++){let c=e+a,d=a*f,g=(this.height-1-c)*this.outLineWidth;for(let a=0;a<this.inputChannels.length;a++){let c=ac.channels[a].name,e=this.channelByteOffsets[c]*this.columns,f=this.decodeChannels[c];if(void 0!==f){b.value=d+e;for(let a=0;a<this.columns;a++){let c=g+a*this.outputChannels+f;this.byteArray[c]=this.getter(i,b)}}}}}}function W(a,b,c,d){if(0===c)return null;let e=a.slice(b,b+c);switch(d){case"NO_COMPRESSION":return new DataView(e.buffer,e.byteOffset,e.byteLength);case"RLE_COMPRESSION":{let a=new Uint8Array(t(e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength))),b=new Uint8Array(a.length);return p(a),q(a,b),new DataView(b.buffer)}case"ZIPS_COMPRESSION":{let a=(0,s.unzlibSync)(e),b=new Uint8Array(a.length);return p(a),q(a,b),new DataView(b.buffer)}default:throw Error("THREE.EXRLoader: "+d+" is unsupported for deep data")}}function X(){let a=this.chunkOffsets,b=this.width,c=this.height,d=this.deepChannels,e=ac.compression,f=this.multiPart,g=this.decodeChannels,h=this.outputChannels,i=this.byteArray instanceof Uint16Array,j=-1;for(let a=0;a<d.length;a++)if("A"===d[a].name){j=a;break}for(let k=0;k<a.length;k++){let l={value:a[k]};f&&(l.value+=4);let m=J(this.viewer,l)-ac.dataWindow.yMin,n=N(this.viewer,l),o=N(this.viewer,l);N(this.viewer,l);let p=W(this.array,l.value,n,e);if(l.value+=n,null===p)continue;let q=new Uint32Array(b);for(let a=0;a<b;a++)q[a]=p.getUint32(4*a,!0);let s=q[b-1];if(0===s){l.value+=o;continue}let t=W(this.array,l.value,o,e),u=[],v=0;for(let a=0;a<d.length;a++)u.push(v),v+=s*d[a].bytesPerSample;let w=(c-1-m)*this.outLineWidth;for(let a=0;a<b;a++){let b=0===a?0:q[a-1],c=q[a]-b;if(0===c)continue;let e=new Float32Array(h),f=0;for(let a=0;a<c;a++){let c=b+a,h=1-f;if(h<=0)break;let i=1;if(j>=0){let a=d[j].bytesPerSample,b=u[j]+c*a;i=2===a?r.km.fromHalfFloat(t.getUint16(b,!0)):t.getFloat32(b,!0)}for(let a=0;a<d.length;a++){let b=d[a],f=g[b.name];if(void 0===f)continue;let i=b.bytesPerSample,j=u[a]+c*i,k=2===i?r.km.fromHalfFloat(t.getUint16(j,!0)):t.getFloat32(j,!0);e[f]+=k*h}f+=i*h}void 0!==g.A&&(e[g.A]=f);let k=w+a*h;for(let a=0;a<h;a++)this.byteArray[k+a]=i?r.km.toHalfFloat(e[a]):e[a]}}}function Y(a,b,c){let d={},e=!1;for(;;){let f=I(b,c);if(""===f)break;e=!0;let g=I(b,c),h=K(a,c),i=function(a,b,c,d,e){if("string"===d||"stringvector"===d||"iccProfile"===d){let a;return a=new TextDecoder().decode(new Uint8Array(b).slice(c.value,c.value+e)),c.value=c.value+e,a}if("chlist"===d)return function(a,b,c,d){let e=c.value,f=[];for(;c.value<e+d-1;){let d=I(b,c),e=J(a,c),g=M(a,c);c.value+=3;let h=J(a,c),i=J(a,c);f.push({name:d,pixelType:e,pLinear:g,xSampling:h,ySampling:i})}return c.value+=1,f}(a,b,c,e);if("chromaticities"===d){let b,d,e,f,g,h;return b=O(a,c),d=O(a,c),e=O(a,c),f=O(a,c),g=O(a,c),h=O(a,c),{redX:b,redY:d,greenX:e,greenY:f,blueX:g,blueY:h,whiteX:O(a,c),whiteY:O(a,c)}}if("compression"===d)return["NO_COMPRESSION","RLE_COMPRESSION","ZIPS_COMPRESSION","ZIP_COMPRESSION","PIZ_COMPRESSION","PXR24_COMPRESSION","B44_COMPRESSION","B44A_COMPRESSION","DWAA_COMPRESSION","DWAB_COMPRESSION"][M(a,c)];if("box2i"===d){let b,d;return b=J(a,c),d=J(a,c),{xMin:b,yMin:d,xMax:J(a,c),yMax:J(a,c)}}else if("envmap"===d)return["ENVMAP_LATLONG","ENVMAP_CUBE"][M(a,c)];else if("tiledesc"===d){let b,d,e;return b=K(a,c),d=K(a,c),{xSize:b,ySize:d,levelMode:["ONE_LEVEL","MIPMAP_LEVELS","RIPMAP_LEVELS"][15&(e=M(a,c))],roundingMode:["ROUND_DOWN","ROUND_UP"][e>>4]}}else if("lineOrder"===d)return["INCREASING_Y","DECREASING_Y","RANDOM_Y"][M(a,c)];else if("float"===d)return O(a,c);else if("v2f"===d)return[O(a,c),O(a,c)];else if("v3f"===d){let b;return b=O(a,c),[b,O(a,c),O(a,c)]}else if("int"===d)return J(a,c);else if("rational"===d)return[J(a,c),K(a,c)];else if("timecode"===d)return[K(a,c),K(a,c)];else return"preview"===d||"deepImageState"===d||"idmanifest"===d?(c.value+=e,"skipped"):(c.value+=e,void 0)}(a,b,c,g,h);void 0===i?console.warn(`THREE.EXRLoader: Skipped unknown header attribute type '${g}'.`):d[f]=i}return e?d:null}let Z={value:0},$=new DataView(a),_=new Uint8Array(a),aa=function(a,b,c){if(0x1312f76!=a.getUint32(0,!0))throw Error("THREE.EXRLoader: Provided file doesn't appear to be in OpenEXR format.");let d=a.getUint8(4),e=a.getUint8(5),f={singleTile:!!(2&e),longName:!!(4&e),deepFormat:!!(8&e),multiPart:!!(16&e)};c.value=8;let g=[];if(f.multiPart){for(;;){let e=Y(a,b,c);if(null===e)break;e.version=d,e.spec=f,g.push(e)}if(0===g.length)throw Error("THREE.EXRLoader: No valid part headers found.")}else{let e=Y(a,b,c);e.version=d,e.spec=f,g.push(e)}return g}($,a,Z),ab=Math.max(0,Math.min(this.part,aa.length-1)),ac=aa[ab];if(ac.spec.multiPart||ac.spec.deepFormat)for(let a=0;a<aa.length;a++){let b=aa[a].chunkCount;if(a===ab){ac._chunkOffsets=[];for(let a=0;a<b;a++)ac._chunkOffsets.push(N($,Z))}else for(let a=0;a<b;a++)N($,Z)}let ad=function(a,b,c,d,e,f){let g={size:0,viewer:b,array:c,offset:d,width:a.dataWindow.xMax-a.dataWindow.xMin+1,height:a.dataWindow.yMax-a.dataWindow.yMin+1,inputChannels:a.channels,channelByteOffsets:{},shouldExpand:!1,yCbCr:!1,totalBytes:null,columns:null,lines:null,type:null,uncompress:null,getter:null,format:null,colorSpace:r.Rg};switch(a.compression){case"NO_COMPRESSION":g.blockHeight=1,g.uncompress=B;break;case"RLE_COMPRESSION":g.blockHeight=1,g.uncompress=C;break;case"ZIPS_COMPRESSION":g.blockHeight=1,g.uncompress=D;break;case"ZIP_COMPRESSION":g.blockHeight=16,g.uncompress=D;break;case"PIZ_COMPRESSION":g.blockHeight=32,g.uncompress=E;break;case"PXR24_COMPRESSION":g.blockHeight=16,g.uncompress=F;break;case"B44_COMPRESSION":case"B44A_COMPRESSION":g.blockHeight=32,g.uncompress=G;break;case"DWAA_COMPRESSION":g.blockHeight=32,g.uncompress=H;break;case"DWAB_COMPRESSION":g.blockHeight=256,g.uncompress=H;break;default:throw Error("THREE.EXRLoader: "+a.compression+" is unsupported")}let h={};for(let b of a.channels)switch(b.name){case"BY":case"RY":case"Y":case"R":case"G":case"B":case"A":h[b.name]=!0,g.type=b.pixelType}let i=!1,j=!1;if(h.Y&&h.RY&&h.BY)g.outputChannels=4,g.yCbCr=!0;else if(h.R&&h.G&&h.B)g.outputChannels=4;else if(h.Y)g.outputChannels=1;else throw Error("THREE.EXRLoader: file contains unsupported data channels.");switch(g.outputChannels){case 4:f==r.W1?(i=!h.A,g.format=r.W1,g.colorSpace=r.Rg,g.outputChannels=4,g.decodeChannels={R:0,G:1,B:2,A:3}):f==r.V9?(g.format=r.V9,g.colorSpace=r.Rg,g.outputChannels=2,g.decodeChannels={R:0,G:1}):f==r.Tr?(g.format=r.Tr,g.colorSpace=r.Rg,g.outputChannels=1,g.decodeChannels={R:0}):j=!0;break;case 1:f==r.W1?(i=!0,g.format=r.W1,g.colorSpace=r.Rg,g.outputChannels=4,g.shouldExpand=!0,g.decodeChannels={Y:0}):f==r.V9?(g.format=r.V9,g.colorSpace=r.Rg,g.outputChannels=2,g.shouldExpand=!0,g.decodeChannels={Y:0}):f==r.Tr?(g.format=r.Tr,g.colorSpace=r.Rg,g.outputChannels=1,g.decodeChannels={Y:0}):j=!0;break;default:j=!0}if(j)throw Error("THREE.EXRLoader: invalid output format for specified file.");if(g.yCbCr&&(g.format=r.W1,g.outputChannels=4,g.decodeChannels={Y:0,RY:1,BY:2},i=!0),1==g.type)switch(e){case r.h5:g.getter=R;break;case r.HN:g.getter=Q}else if(2==g.type)switch(e){case r.h5:g.getter=O;break;case r.HN:g.getter=P}else throw Error("THREE.EXRLoader: unsupported pixelType "+g.type+" for "+a.compression+".");g.columns=g.width;let k=g.width*g.height*g.outputChannels;switch(e){case r.h5:g.byteArray=new Float32Array(k),i&&g.byteArray.fill(1,0,k);break;case r.HN:g.byteArray=new Uint16Array(k),i&&g.byteArray.fill(15360,0,k);break;default:console.error("THREE.EXRLoader: unsupported type: ",e)}let l=0;for(let b of a.channels)void 0!==g.decodeChannels[b.name]&&(g.channelByteOffsets[b.name]=l),l+=2*b.pixelType;if(g.totalBytes=l,g.outLineWidth=g.width*g.outputChannels,a.spec.deepFormat){g.deepChannels=[];let b=0;for(let c of a.channels){let a=0===c.pixelType?4:2*c.pixelType;g.deepChannels.push({name:c.name,pixelType:c.pixelType,bytesPerSample:a}),b+=a}g.deepBytesPerSample=b,g.chunkOffsets=a._chunkOffsets,g.multiPart=a.spec.multiPart,g.decode=X.bind(g)}else if(a.spec.singleTile){g.blockHeight=a.tiles.ySize,g.blockWidth=a.tiles.xSize;let c=function(a,b,c){let d=0;switch(a.levelMode){case"ONE_LEVEL":d=1;break;case"MIPMAP_LEVELS":var e,f;let g;e=Math.max(b,c),f=a.roundingMode,g=Math.log2(e),d=("ROUND_DOWN"==f?Math.floor(g):Math.ceil(g))+1;break;case"RIPMAP_LEVELS":throw Error("THREE.EXRLoader: RIPMAP_LEVELS tiles currently unsupported.")}return d}(a.tiles,g.width,g.height),e=S(c,g.width,a.tiles.xSize,a.tiles.roundingMode),f=S(c,g.height,a.tiles.ySize,a.tiles.roundingMode);g.tileCount=e[0]*f[0];for(let a=0;a<c;a++)for(let c=0;c<f[a];c++)for(let c=0;c<e[a];c++)N(b,d);g.decode=T.bind(g)}else if(a.spec.multiPart)g.blockWidth=g.width,g.chunkOffsets=a._chunkOffsets,g.decode=V.bind(g);else{g.blockWidth=g.width;let a=Math.ceil(g.height/g.blockHeight);for(let c=0;c<a;c++)N(b,d);g.decode=U.bind(g)}return g}(ac,$,_,Z,this.type,this.outputFormat);if(ad.decode(),ad.shouldExpand){let a=ad.byteArray;if(this.outputFormat==r.W1)for(let b=0;b<a.length;b+=4)a[b+2]=a[b+1]=a[b];else if(this.outputFormat==r.V9)for(let b=0;b<a.length;b+=2)a[b+1]=a[b]}if(ad.yCbCr){let a=ad.byteArray,b=ad.width*ad.height;if(this.type===r.HN)for(let c=0;c<b;c++){let b=4*c,d=r.km.fromHalfFloat(a[b]),e=r.km.fromHalfFloat(a[b+1]),f=r.km.fromHalfFloat(a[b+2]),g=(1+e)*d,h=(1+f)*d,i=(d-.2126*g-.0722*h)/.7152;a[b]=r.km.toHalfFloat(Math.max(0,g)),a[b+1]=r.km.toHalfFloat(Math.max(0,i)),a[b+2]=r.km.toHalfFloat(Math.max(0,h))}else for(let c=0;c<b;c++){let b=4*c,d=a[b],e=a[b+1],f=a[b+2],g=(1+e)*d,h=(1+f)*d;a[b]=Math.max(0,g),a[b+1]=Math.max(0,(d-.2126*g-.0722*h)/.7152),a[b+2]=Math.max(0,h)}}return{header:ac,width:ad.width,height:ad.height,data:ad.byteArray,format:ad.format,colorSpace:ad.colorSpace,type:this.type,minFilter:r.VV,magFilter:r.VV,generateMipmaps:!1,flipY:!1}}setDataType(a){return this.type=a,this}setOutputFormat(a){return this.outputFormat=a,this}setPart(a){return this.part=a,this}}class u extends c.cD{load(a,b,d,f){let g=new c.qJ(this.manager);g.setResponseType("arraybuffer"),g.setRequestHeader(this.requestHeader),g.setPath(this.path),g.setWithCredentials(this.withCredentials),g.load(a,c=>{e(c instanceof ArrayBuffer);try{b(c)}catch(b){null!=f?f(b):console.error(b),this.manager.itemError(a)}},d,f)}}let v="This constructor is not a subclass of Float16Array",w="The constructor property value is not an object",x="Attempting to access detached ArrayBuffer",y="Cannot convert undefined or null to object",z="Cannot mix BigInt and other types, use explicit conversions",A="@@iterator property is not callable",B="Reduce of empty array with no initial value",C="Offset is out of bounds";function D(a){return(b,...c)=>F(a,b,c)}function E(a,b){return D(J(a,b).get)}let{apply:F,construct:G,defineProperty:H,get:I,getOwnPropertyDescriptor:J,getPrototypeOf:K,has:L,ownKeys:M,set:N,setPrototypeOf:O}=Reflect,P=Proxy,{EPSILON:Q,MAX_SAFE_INTEGER:R,isFinite:S,isNaN:T}=Number,{iterator:U,species:V,toStringTag:W,for:X}=Symbol,Y=Object,{create:Z,defineProperty:$,freeze:_,is:aa}=Y,ab=Y.prototype,ac=ab.__lookupGetter__?D(ab.__lookupGetter__):(a,b)=>{if(null==a)throw aW(y);let c=Y(a);do{let a=J(c,b);if(void 0!==a)return ad(a,"get")?a.get:void 0}while(null!==(c=K(c)))},ad=Y.hasOwn||D(ab.hasOwnProperty),ae=Array,af=ae.isArray,ag=ae.prototype,ah=D(ag.join),ai=D(ag.push),aj=D(ag.toLocaleString),ak=ag[U],al=D(ak),{abs:am,trunc:an}=Math,ao=ArrayBuffer,ap=ao.isView,aq=ao.prototype,ar=D(aq.slice),as=E(aq,"byteLength"),at="u">typeof SharedArrayBuffer?SharedArrayBuffer:null,au=at&&E(at.prototype,"byteLength"),av=K(Uint8Array),aw=av.from,ax=av.prototype,ay=ax[U],az=D(ax.keys),aA=D(ax.values),aB=D(ax.entries),aC=D(ax.set),aD=D(ax.reverse),aE=D(ax.fill),aF=D(ax.copyWithin),aG=D(ax.sort),aH=D(ax.slice),aI=D(ax.subarray),aJ=E(ax,"buffer"),aK=E(ax,"byteOffset"),aL=E(ax,"length"),aM=E(ax,W),aN=Uint8Array,aO=Uint16Array,aP=Uint32Array,aQ=Float32Array,aR=K([][U]()),aS=D(aR.next),aT=D(function*(){}().next),aU=K(aR),aV=D(DataView.prototype.getUint16),aW=TypeError,aX=RangeError,aY=WeakSet,aZ=aY.prototype,a$=D(aZ.add),a_=D(aZ.has),a0=WeakMap,a1=a0.prototype,a2=D(a1.get),a3=D(a1.has),a4=D(a1.set),a5=new a0,a6=Z(null,{next:{value:function(){return aS(a2(a5,this))}},[U]:{value:function(){return this}}});function a7(a){if(a[U]===ak&&aR.next===aS)return a;let b=Z(a6);return a4(a5,b,al(a)),b}let a8=new a0,a9=Z(aU,{next:{value:function(){return aT(a2(a8,this))},writable:!0,configurable:!0}});for(let a of M(aR))"next"!==a&&$(a9,a,J(aR,a));function ba(a){let b=Z(a9);return a4(a8,b,a),b}function bb(a){return null!==a&&"object"==typeof a||"function"==typeof a}function bc(a){return null!==a&&"object"==typeof a}function bd(a){return void 0!==aM(a)}function be(a){let b=aM(a);return"BigInt64Array"===b||"BigUint64Array"===b}function bf(a){if(null===at)return!1;try{return au(a),!0}catch{return!1}}function bg(a){return!!af(a)&&a[U]===ak&&aR.next===aS}function bh(a){if("string"!=typeof a)return!1;let b=+a;return a===b+""&&!!S(b)&&b===an(b)}let bi=X("__Float16Array__"),bj=1/Q,bk=9765625e-10*bj,bl=new ao(4),bm=new aQ(bl),bn=new aP(bl),bo=new aO(512),bp=new aN(512);for(let a=0;a<256;++a){let b=a-127;b<-24?(bo[a]=0,bo[256|a]=32768,bp[a]=24,bp[256|a]=24):b<-14?(bo[a]=1024>>-b-14,bo[256|a]=1024>>-b-14|32768,bp[a]=-b-1,bp[256|a]=-b-1):b<=15?(bo[a]=b+15<<10,bo[256|a]=b+15<<10|32768,bp[a]=13,bp[256|a]=13):b<128?(bo[a]=31744,bo[256|a]=64512,bp[a]=24,bp[256|a]=24):(bo[a]=31744,bo[256|a]=64512,bp[a]=13,bp[256|a]=13)}function bq(a){bm[0]=function(a){let b=+a;if(!S(b)||0===b)return b;let c=b>0?1:-1,d=am(b);if(d<6103515625e-14)return c*(d/5960464477539063e-23+bj-bj)*5960464477539063e-23;let e=(1+bk)*d,f=e-(e-d);return f>65504||T(f)?1/0*c:c*f}(a);let b=bn[0],c=b>>23&511;return bo[c]+((8388607&b)>>bp[c])}let br=new aP(2048);for(let a=1;a<1024;++a){let b=a<<13,c=0;for(;(8388608&b)==0;)b<<=1,c-=8388608;b&=-8388609,c+=0x38800000,br[a]=b|c}for(let a=1024;a<2048;++a)br[a]=0x38000000+(a-1024<<13);let bs=new aP(64);for(let a=1;a<31;++a)bs[a]=a<<23;bs[31]=0x47800000,bs[32]=0x80000000;for(let a=33;a<63;++a)bs[a]=0x80000000+(a-32<<23);bs[63]=0xc7800000;let bt=new aO(64);for(let a=1;a<64;++a)32!==a&&(bt[a]=1024);function bu(a){let b=a>>10;return bn[0]=br[bt[b]+(1023&a)]+bs[b],bm[0]}function bv(a){let b=+a;return T(b)||0===b?0:an(b)}function bw(a){let b=bv(a);return b<0?0:b<R?b:R}function bx(a,b){if(!bb(a))throw aW("This is not an object");let c=a.constructor;if(void 0===c)return b;if(!bb(c))throw aW(w);return c[V]??b}function by(a){if(bf(a))return!1;try{return ar(a,0,0),!1}catch{}return!0}function bz(a,b){let c=T(a),d=T(b);if(c&&d)return 0;if(c)return 1;if(d||a<b)return -1;if(a>b)return 1;if(0===a&&0===b){let c=aa(a,0),d=aa(b,0);if(!c&&d)return -1;if(c&&!d)return 1}return 0}let bA=new a0;function bB(a){return a3(bA,a)||!ap(a)&&function(a){if(!bc(a))return!1;let b=K(a);if(!bc(b))return!1;let c=b.constructor;if(void 0===c)return!1;if(!bb(c))throw aW(w);return L(c,bi)}(a)}function bC(a){if(!bB(a))throw aW("This is not a Float16Array object")}function bD(a,b){let c=bB(a),d=bd(a);if(!c&&!d)throw aW("Species constructor didn't return TypedArray object");if("number"==typeof b&&(c?aL(bE(a)):aL(a))<b)throw aW("Derived constructor created TypedArray object which was too small length");if(be(a))throw aW(z)}function bE(a){let b=a2(bA,a);if(void 0!==b){if(by(aJ(b)))throw aW(x);return b}let c=a.buffer;if(by(c))throw aW(x);return a2(bA,G(bI,[c,a.byteOffset,a.length],a.constructor))}function bF(a){let b=aL(a),c=[];for(let d=0;d<b;++d)c[d]=bu(a[d]);return c}let bG=new aY;for(let a of M(ax)){if(a===W)continue;let b=J(ax,a);ad(b,"get")&&"function"==typeof b.get&&a$(bG,b.get)}let bH=_({get:(a,b,c)=>bh(b)&&ad(a,b)?bu(I(a,b)):a_(bG,ac(a,b))?I(a,b):I(a,b,c),set:(a,b,c,d)=>bh(b)&&ad(a,b)?N(a,b,bq(c)):N(a,b,c,d),getOwnPropertyDescriptor(a,b){if(bh(b)&&ad(a,b)){let c=J(a,b);return c.value=bu(c.value),c}return J(a,b)},defineProperty:(a,b,c)=>(bh(b)&&ad(a,b)&&ad(c,"value")&&(c.value=bq(c.value)),H(a,b,c))});class bI{constructor(a,b,c){let d;if(bB(a))d=G(aO,[bE(a)],new.target);else if(bb(a)&&!(function(a){try{return!af(a)&&(as(a),!0)}catch{return!1}}(a)||bf(a))){let b,c;if(bd(a)){if(b=a,c=aL(a),by(aJ(a)))throw aW(x);if(be(a))throw aW(z);d=G(aO,[new ao(2*c)],new.target)}else{let e=a[U];if(null!=e&&"function"!=typeof e)throw aW(A);null!=e?bg(a)?(b=a,c=a.length):c=(b=[...a]).length:c=bw((b=a).length),d=G(aO,[c],new.target)}for(let a=0;a<c;++a)d[a]=bq(b[a])}else d=G(aO,arguments,new.target);let e=new P(d,bH);return a4(bA,e,d),e}static from(a,...b){let c,d;if(!L(this,bi))throw aW(v);if(this===bI){if(bB(a)&&0===b.length){let b=bE(a),c=new aO(aJ(b),aK(b),aL(b));return new bI(aJ(aH(c)))}if(0===b.length)return new bI(aJ(((...a)=>F(aw,aO,a))(a,bq)));let c=b[0];return new bI(aJ(((...a)=>F(aw,aO,a))(a,function(a,...b){return bq(F(c,this,[a,...a7(b)]))},b[1])))}let e=a[U];if(null!=e&&"function"!=typeof e)throw aW(A);if(null!=e)bg(a)?(c=a,d=a.length):bd(a)&&a[U]===ay&&aR.next===aS?(c=a,d=aL(a)):d=(c=[...a]).length;else{if(null==a)throw aW(y);d=bw((c=Y(a)).length)}let f=new this(d);if(0===b.length)for(let a=0;a<d;++a)f[a]=c[a];else{let a=b[0],e=b[1];for(let b=0;b<d;++b)f[b]=F(a,e,[c[b],b])}return f}static of(...a){if(!L(this,bi))throw aW(v);let b=a.length;if(this===bI){let c=new bI(b),d=bE(c);for(let c=0;c<b;++c)d[c]=bq(a[c]);return c}let c=new this(b);for(let d=0;d<b;++d)c[d]=a[d];return c}keys(){return bC(this),az(bE(this))}values(){bC(this);let a=bE(this);return ba(function*(){for(let b of aA(a))yield bu(b)}())}entries(){bC(this);let a=bE(this);return ba(function*(){for(let[b,c]of aB(a))yield[b,bu(c)]}())}at(a){bC(this);let b=bE(this),c=aL(b),d=bv(a),e=d>=0?d:c+d;if(!(e<0||e>=c))return bu(b[e])}with(a,b){bC(this);let c=bE(this),d=aL(c),e=bv(a),f=e>=0?e:d+e;if(f<0||f>=d)throw aX(C);let g=new aO(aJ(c),aK(c),aL(c)),h=new bI(aJ(aH(g)));return bE(h)[f]=bq(+b),h}map(a,...b){bC(this);let c=bE(this),d=aL(c),e=b[0],f=bx(c,bI);if(f===bI){let b=new bI(d),f=bE(b);for(let b=0;b<d;++b){let d=bu(c[b]);f[b]=bq(F(a,e,[d,b,this]))}return b}let g=new f(d);bD(g,d);for(let b=0;b<d;++b){let d=bu(c[b]);g[b]=F(a,e,[d,b,this])}return g}filter(a,...b){bC(this);let c=bE(this),d=aL(c),e=b[0],f=[];for(let b=0;b<d;++b){let d=bu(c[b]);F(a,e,[d,b,this])&&ai(f,d)}let g=new(bx(c,bI))(f);return bD(g),g}reduce(a,...b){let c,d;bC(this);let e=bE(this),f=aL(e);if(0===f&&0===b.length)throw aW(B);0===b.length?(c=bu(e[0]),d=1):(c=b[0],d=0);for(let b=d;b<f;++b)c=a(c,bu(e[b]),b,this);return c}reduceRight(a,...b){let c,d;bC(this);let e=bE(this),f=aL(e);if(0===f&&0===b.length)throw aW(B);0===b.length?(c=bu(e[f-1]),d=f-2):(c=b[0],d=f-1);for(let b=d;b>=0;--b)c=a(c,bu(e[b]),b,this);return c}forEach(a,...b){bC(this);let c=bE(this),d=aL(c),e=b[0];for(let b=0;b<d;++b)F(a,e,[bu(c[b]),b,this])}find(a,...b){bC(this);let c=bE(this),d=aL(c),e=b[0];for(let b=0;b<d;++b){let d=bu(c[b]);if(F(a,e,[d,b,this]))return d}}findIndex(a,...b){bC(this);let c=bE(this),d=aL(c),e=b[0];for(let b=0;b<d;++b)if(F(a,e,[bu(c[b]),b,this]))return b;return -1}findLast(a,...b){bC(this);let c=bE(this),d=aL(c),e=b[0];for(let b=d-1;b>=0;--b){let d=bu(c[b]);if(F(a,e,[d,b,this]))return d}}findLastIndex(a,...b){bC(this);let c=bE(this),d=aL(c),e=b[0];for(let b=d-1;b>=0;--b)if(F(a,e,[bu(c[b]),b,this]))return b;return -1}every(a,...b){bC(this);let c=bE(this),d=aL(c),e=b[0];for(let b=0;b<d;++b)if(!F(a,e,[bu(c[b]),b,this]))return!1;return!0}some(a,...b){bC(this);let c=bE(this),d=aL(c),e=b[0];for(let b=0;b<d;++b)if(F(a,e,[bu(c[b]),b,this]))return!0;return!1}set(a,...b){bC(this);let c=bE(this),d=bv(b[0]);if(d<0)throw aX(C);if(null==a)throw aW(y);if(be(a))throw aW(z);if(bB(a))return aC(bE(this),bE(a),d);if(bd(a)&&by(aJ(a)))throw aW(x);let e=aL(c),f=Y(a),g=bw(f.length);if(1/0===d||g+d>e)throw aX(C);for(let a=0;a<g;++a)c[a+d]=bq(f[a])}reverse(){return bC(this),aD(bE(this)),this}toReversed(){bC(this);let a=bE(this),b=new aO(aJ(a),aK(a),aL(a)),c=new bI(aJ(aH(b)));return aD(bE(c)),c}fill(a,...b){return bC(this),aE(bE(this),bq(a),...a7(b)),this}copyWithin(a,b,...c){return bC(this),aF(bE(this),a,b,...a7(c)),this}sort(a){bC(this);let b=bE(this),c=void 0!==a?a:bz;return aG(b,(a,b)=>c(bu(a),bu(b))),this}toSorted(a){bC(this);let b=bE(this);if(void 0!==a&&"function"!=typeof a)throw new aW("The comparison function must be either a function or undefined");let c=void 0!==a?a:bz,d=new aO(aJ(b),aK(b),aL(b)),e=new bI(aJ(aH(d)));return aG(bE(e),(a,b)=>c(bu(a),bu(b))),e}slice(a,b){let c,d;bC(this);let e=bE(this),f=bx(e,bI);if(f===bI){let c=new aO(aJ(e),aK(e),aL(e));return new bI(aJ(aH(c,a,b)))}let g=aL(e),h=bv(a),i=void 0===b?g:bv(b);c=-1/0===h?0:h<0?g+h>0?g+h:0:g<h?g:h;let j=(d=-1/0===i?0:i<0?g+i>0?g+i:0:g<i?g:i)-c>0?d-c:0,k=new f(j);if(bD(k,j),0===j)return k;if(by(aJ(e)))throw aW(x);let l=0;for(;c<d;)k[l]=bu(e[c]),++c,++l;return k}subarray(a,b){bC(this);let c=bE(this),d=bx(c,bI),e=aI(new aO(aJ(c),aK(c),aL(c)),a,b),f=new d(aJ(e),aK(e),aL(e));return bD(f),f}indexOf(a,...b){bC(this);let c=bE(this),d=aL(c),e=bv(b[0]);if(1/0===e)return -1;e<0&&(e+=d)<0&&(e=0);for(let b=e;b<d;++b)if(ad(c,b)&&bu(c[b])===a)return b;return -1}lastIndexOf(a,...b){bC(this);let c=bE(this),d=aL(c),e=b.length>=1?bv(b[0]):d-1;if(-1/0===e)return -1;e>=0?e=e<d-1?e:d-1:e+=d;for(let b=e;b>=0;--b)if(ad(c,b)&&bu(c[b])===a)return b;return -1}includes(a,...b){bC(this);let c=bE(this),d=aL(c),e=bv(b[0]);if(1/0===e)return!1;e<0&&(e+=d)<0&&(e=0);let f=T(a);for(let b=e;b<d;++b){let d=bu(c[b]);if(f&&T(d)||d===a)return!0}return!1}join(a){return bC(this),ah(bF(bE(this)),a)}toLocaleString(...a){return bC(this),aj(bF(bE(this)),...a7(a))}get[W](){if(bB(this))return"Float16Array"}}$(bI,"BYTES_PER_ELEMENT",{value:2}),$(bI,bi,{}),O(bI,av);let bJ=bI.prototype;$(bJ,"BYTES_PER_ELEMENT",{value:2}),$(bJ,U,{value:bJ.values,writable:!0,configurable:!0}),O(bJ,ax);class bK extends c.cD{constructor(a,b){super(b),this.parser=a}load(a,b,c,d){let e=new u(this.manager);e.setRequestHeader(this.requestHeader),e.setPath(this.path),e.setWithCredentials(this.withCredentials),e.load(a,c=>{try{b(this.parser(c))}catch(b){null!=d?d(b):console.error(b),this.manager.itemError(a)}},c,d)}}class bL extends c.cD{constructor(a,b,d={},e){super(e),this.textureClass=a,this.parser=b,this.options={format:c.W1,minFilter:c.VV,magFilter:c.VV,...d}}load(a,b,d,f){let g=new this.textureClass,h=new bK(this.parser,this.manager);return h.setRequestHeader(this.requestHeader),h.setPath(this.path),h.setWithCredentials(this.withCredentials),h.load(a,a=>{let d;g.image.data=a instanceof bI?new Uint16Array(a.buffer):a;let{width:f,height:h,depth:i,...j}=this.options;null!=f&&(g.image.width=f),null!=h&&(g.image.height=h),"depth"in g.image&&null!=i&&(g.image.depth=i),e(null!=(d=a instanceof Int8Array?c.tr:a instanceof Uint8Array||a instanceof Uint8ClampedArray?c.Zi:a instanceof Int16Array?c.Fh:a instanceof Uint16Array?c.Za:a instanceof Int32Array?c._h:a instanceof Uint32Array?c.MC:a instanceof bI?c.HN:a instanceof Float32Array||a instanceof Float64Array?c.h5:null)),g.type=d,Object.assign(g,j),g.needsUpdate=!0,b?.(g)},d,f),g}}let bM=c.rB.clamp,bN=(c.rB.euclideanModulo,c.rB.inverseLerp,c.rB.lerp),bO=c.rB.degToRad;function bP(a){return"number"==typeof a?Math.floor(a):"string"==typeof a?parseInt(a,10):"boolean"==typeof a?+a:0}function bQ(a){return"number"==typeof a?a:"string"==typeof a?parseFloat(a):"boolean"==typeof a?+a:0}c.rB.radToDeg,c.rB.isPowerOfTwo,c.rB.ceilPowerOfTwo,c.rB.floorPowerOfTwo,c.rB.normalize;class bR extends c.cD{constructor(a={},b){super(b),this.options=a}load(a,b,d,e){let{width:f,height:g,depth:h}=this.options,i=new c.HY(null,f,g,h),j=new t(this.manager);return j.setRequestHeader(this.requestHeader),j.setPath(this.path),j.setWithCredentials(this.withCredentials),j.load(a,c=>{let{image:d}=c;i.image={data:d.data,width:f??d.width,height:g??d.height,depth:h??Math.sqrt(d.height)},i.type=c.type,i.format=c.format,i.colorSpace=c.colorSpace,i.needsUpdate=!0;try{b?.(i)}catch(b){null!=e?e(b):console.error(b),this.manager.itemError(a)}},d,e),i}}class bS extends c.cD{constructor(a={},b){super(b),this.options=a}load(a,b,d,e){let{width:f,height:g}=this.options,h=new c.U7(null,f,g),i=new t(this.manager);return i.setRequestHeader(this.requestHeader),i.setPath(this.path),i.setWithCredentials(this.withCredentials),i.load(a,c=>{let{image:d}=c;h.image={data:d.data,width:f??d.width,height:g??d.height},h.type=c.type,h.format=c.format,h.colorSpace=c.colorSpace,h.needsUpdate=!0;try{b?.(h)}catch(b){null!=e?e(b):console.error(b),this.manager.itemError(a)}},d,e),h}}let bT=class a{constructor(a=0,b=0,c=0,d=0){this.west=a,this.south=b,this.east=c,this.north=d}get width(){let a=this.east;return a<this.west&&(a+=2*Math.PI),a-this.west}get height(){return this.north-this.south}set(a,b,c,d){return this.west=a,this.south=b,this.east=c,this.north=d,this}clone(){return new a(this.west,this.south,this.east,this.north)}copy(a){return this.west=a.west,this.south=a.south,this.east=a.east,this.north=a.north,this}equals(a){return a.west===this.west&&a.south===this.south&&a.east===this.east&&a.north===this.north}at(a,b,c=new q){return c.set(this.west+(this.east-this.west)*a,this.north+(this.south-this.north)*b)}fromArray(a,b=0){return this.west=a[b],this.south=a[b+1],this.east=a[b+2],this.north=a[b+3],this}toArray(a=[],b=0){return a[b]=this.west,a[b+1]=this.south,a[b+2]=this.east,a[b+3]=this.north,a}*[Symbol.iterator](){yield this.west,yield this.south,yield this.east,yield this.north}};bT.MAX=new bT(q.MIN_LONGITUDE,q.MIN_LATITUDE,q.MAX_LONGITUDE,q.MAX_LATITUDE);let bU=/^[ \t]*#include +"([\w\d./]+)"/gm;Symbol.iterator;let bV=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*(?:i\s*\+\+|\+\+\s*i)\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function bW(a,b,c,d){let e="";for(let a=parseInt(b,10);a<parseInt(c,10);++a)e+=d.replace(/\[\s*i\s*\]/g,`[${a}]`).replace(/UNROLLED_LOOP_INDEX/g,`${a}`);return e}a.s(["B",0,bS,"K",0,(a,c)=>(function(a,c,d,e=!0){if(e===function(){if(null!=b)return b;let a=new Uint32Array([0x10000000]);return b=0===new Uint8Array(a.buffer,a.byteOffset,a.byteLength)[0]}())return new c(a);let f=Object.assign(new DataView(a),{getFloat16(a,b){return function(a,b,...c){return bu(aV(a,b,...a7(c)))}(this,a,b)}}),g=new c(f.byteLength/c.BYTES_PER_ELEMENT);for(let a=0,b=0;a<g.length;++a,b+=c.BYTES_PER_ELEMENT)g[a]=f[d](b,e);return g})(a,bI,"getFloat16",c),"N",0,function(a,{min:b=Number.MIN_SAFE_INTEGER,max:d=Number.MAX_SAFE_INTEGER}={}){return(e,f)=>{e instanceof c.C2?Object.defineProperty(e,f,{enumerable:!0,get(){let b=this.defines?.[a];return null!=b?bP(b):0},set(c){c!==this[f]&&(this.defines??={},this.defines[a]=bM(c,b,d).toFixed(0),this.needsUpdate=!0)}}):Object.defineProperty(e,f,{enumerable:!0,get(){let b=this.defines.get(a);return null!=b?bP(b):0},set(c){c!==this[f]&&(this.defines.set(a,bM(c,b,d).toFixed(0)),this.setChanged())}})}},"O",0,bM,"P",0,function(a,b,c){let d={};for(let a of c)d[a]={enumerable:!0,get:()=>b.uniforms[a].value,set:c=>{b.uniforms[a].value=c}};return Object.defineProperties(a,d),a},"Q",0,function(a){return a.replace(bV,bW)},"U",0,u,"Z",0,function a(b,c){return b.replace(bU,(b,d)=>{let e=d.split("/").reduce((a,b)=>"string"!=typeof a&&null!=a?a[b]:void 0,c);if("string"!=typeof e)throw Error(`Could not find include for ${d}.`);return a(e,c)})},"a",0,function(a){return a instanceof Int8Array||a instanceof Uint8Array||a instanceof Uint8ClampedArray||a instanceof Int16Array||a instanceof Uint16Array||a instanceof Int32Array||a instanceof Uint32Array||a instanceof bI||a instanceof Float32Array||a instanceof Float64Array},"b",0,bR,"c",0,function(a){},"e",0,function(a){return(b,d)=>{b instanceof c.C2?Object.defineProperty(b,d,{enumerable:!0,get(){return this.defines?.[a]!=null},set(b){b!==this[d]&&(b?(this.defines??={},this.defines[a]="1"):delete this.defines?.[a],this.needsUpdate=!0)}}):Object.defineProperty(b,d,{enumerable:!0,get(){return this.defines.has(a)},set(b){b!==this[d]&&(b?this.defines.set(a,"1"):this.defines.delete(a),this.setChanged())}})}},"f",0,function(a,{min:b=-1/0,max:d=1/0,precision:e=7}={}){return(f,g)=>{f instanceof c.C2?Object.defineProperty(f,g,{enumerable:!0,get(){let b=this.defines?.[a];return null!=b?bQ(b):0},set(c){c!==this[g]&&(this.defines??={},this.defines[a]=bM(c,b,d).toFixed(e),this.needsUpdate=!0)}}):Object.defineProperty(f,g,{enumerable:!0,get(){let b=this.defines.get(a);return null!=b?bQ(b):0},set(c){c!==this[g]&&(this.defines.set(a,bM(c,b,d).toFixed(e)),this.setChanged())}})}},"g",0,function(a){return a instanceof d.T?null!=a.getContext().getExtension("OES_texture_float_linear"):a.backend.hasFeature?.("float32-filterable")??!1},"h",0,function(a,{validate:b}={}){return(d,e)=>{d instanceof c.C2?Object.defineProperty(d,e,{enumerable:!0,get(){return this.defines?.[a]},set(c){if(c!==this[e]){if(b?.(c)===!1)return void console.error(`Expression validation failed: ${c}`);this.defines??={},this.defines[a]=c,this.needsUpdate=!0}}}):Object.defineProperty(d,e,{enumerable:!0,get(){return this.defines.get(a)},set(c){if(c!==this[e]){if(b?.(c)===!1)return void console.error(`Expression validation failed: ${c}`);this.defines.set(a,c),this.setChanged()}}})}},"i",0,bN,"j",0,bO,"k",0,function(a,...b){let c={};for(let a=0;a<b.length;a+=2){let d=b[a];for(let e of b[a+1])c[e]={enumerable:!0,get:()=>d[e],set:a=>{d[e]=a}}}return Object.defineProperties(a,c),a},"r",0,function(a,b,d,e=0,f=1){return c.rB.mapLinear(a,b,d,e,f)},"s",0,bL,"u",0,function(a){return Math.min(Math.max(a,0),1)},"w",0,bI],503e3),a.s(["f",0,n],705728),a.s(["f",0,q],406663)},701085,a=>{let b,c,d;var e=a.i(190072),f=(b=new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),c=new Float32Array([0,0,2,0,0,2]),(d=new e.ld).setAttribute("position",new e.f5(b,3)),d.setAttribute("uv",new e.f5(c,2)),d),g=class a{static get fullscreenGeometry(){return f}constructor(a="Pass",b=new e.P6,c=new e.Sc){this.name=a,this.renderer=null,this.scene=b,this.camera=c,this.screen=null,this.rtt=!0,this.needsSwap=!0,this.needsDepthBlit=!1,this.needsDepthTexture=!1,this.enabled=!0}get renderToScreen(){return!this.rtt}set renderToScreen(a){if(this.rtt===a){let b=this.fullscreenMaterial;null!==b&&(b.needsUpdate=!0),this.rtt=!a}}set mainScene(a){}set mainCamera(a){}setRenderer(a){this.renderer=a}isEnabled(){return this.enabled}setEnabled(a){this.enabled=a}get fullscreenMaterial(){return null!==this.screen?this.screen.material:null}set fullscreenMaterial(b){let c=this.screen;null!==c?c.material=b:((c=new e.kE(a.fullscreenGeometry,b)).frustumCulled=!1,null===this.scene&&(this.scene=new e.P6),this.scene.add(c),this.screen=c)}getFullscreenMaterial(){return this.fullscreenMaterial}setFullscreenMaterial(a){this.fullscreenMaterial=a}getDepthTexture(){return null}setDepthTexture(a,b=e.Yx){}render(a,b,c,d,e){throw Error("Render method not implemented!")}setSize(a,b){}initialize(a,b,c){}dispose(){for(let b of Object.keys(this)){let c=this[b];(c instanceof e.qL||c instanceof e.C2||c instanceof e.Sk||c instanceof a)&&this[b].dispose()}null!==this.fullscreenMaterial&&this.fullscreenMaterial.dispose()}},h=class extends g{constructor(){super("ClearMaskPass",null,null),this.needsSwap=!1}render(a,b,c,d,e){let f=a.state.buffers.stencil;f.setLocked(!1),f.setTest(!1)}},i=`#ifdef COLOR_WRITE
#include <common>
#include <dithering_pars_fragment>
#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
#endif
#ifdef DEPTH_WRITE
#include <packing>
#ifdef GL_FRAGMENT_PRECISION_HIGH
uniform highp sampler2D depthBuffer;
#else
uniform mediump sampler2D depthBuffer;
#endif
float readDepth(const in vec2 uv){
#if DEPTH_PACKING == 3201
return unpackRGBAToDepth(texture2D(depthBuffer,uv));
#else
return texture2D(depthBuffer,uv).r;
#endif
}
#endif
#ifdef USE_WEIGHTS
uniform vec4 channelWeights;
#endif
uniform float opacity;varying vec2 vUv;void main(){
#ifdef COLOR_WRITE
vec4 texel=texture2D(inputBuffer,vUv);
#ifdef USE_WEIGHTS
texel*=channelWeights;
#endif
gl_FragColor=opacity*texel;
#ifdef COLOR_SPACE_CONVERSION
#include <colorspace_fragment>
#endif
#include <dithering_fragment>
#else
gl_FragColor=vec4(0.0);
#endif
#ifdef DEPTH_WRITE
gl_FragDepth=readDepth(vUv);
#endif
}`,j="varying vec2 vUv;void main(){vUv=position.xy*0.5+0.5;gl_Position=vec4(position.xy,1.0,1.0);}",k=class extends e.Zg{constructor(){super({name:"CopyMaterial",defines:{COLOR_SPACE_CONVERSION:"1",DEPTH_PACKING:"0",COLOR_WRITE:"1"},uniforms:{inputBuffer:new e.MY(null),depthBuffer:new e.MY(null),channelWeights:new e.MY(null),opacity:new e.MY(1)},blending:e.A1,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:i,vertexShader:j}),this.depthFunc=e.Io}get inputBuffer(){return this.uniforms.inputBuffer.value}set inputBuffer(a){let b=null!==a;this.colorWrite!==b&&(b?this.defines.COLOR_WRITE=!0:delete this.defines.COLOR_WRITE,this.colorWrite=b,this.needsUpdate=!0),this.uniforms.inputBuffer.value=a}get depthBuffer(){return this.uniforms.depthBuffer.value}set depthBuffer(a){let b=null!==a;this.depthWrite!==b&&(b?this.defines.DEPTH_WRITE=!0:delete this.defines.DEPTH_WRITE,this.depthTest=b,this.depthWrite=b,this.needsUpdate=!0),this.uniforms.depthBuffer.value=a}set depthPacking(a){this.defines.DEPTH_PACKING=a.toFixed(0),this.needsUpdate=!0}get colorSpaceConversion(){return void 0!==this.defines.COLOR_SPACE_CONVERSION}set colorSpaceConversion(a){this.colorSpaceConversion!==a&&(a?this.defines.COLOR_SPACE_CONVERSION=!0:delete this.defines.COLOR_SPACE_CONVERSION,this.needsUpdate=!0)}get channelWeights(){return this.uniforms.channelWeights.value}set channelWeights(a){null!==a?(this.defines.USE_WEIGHTS="1",this.uniforms.channelWeights.value=a):delete this.defines.USE_WEIGHTS,this.needsUpdate=!0}setInputBuffer(a){this.uniforms.inputBuffer.value=a}getOpacity(a){return this.uniforms.opacity.value}setOpacity(a){this.uniforms.opacity.value=a}},l=class extends g{constructor(a,b=!0){super("CopyPass"),this.fullscreenMaterial=new k,this.needsSwap=!1,this.renderTarget=a,void 0===a&&(this.renderTarget=new e.qL(1,1,{minFilter:e.VV,magFilter:e.VV,stencilBuffer:!1,depthBuffer:!1}),this.renderTarget.texture.name="CopyPass.Target"),this.autoResize=b}get resize(){return this.autoResize}set resize(a){this.autoResize=a}get texture(){return this.renderTarget.texture}getTexture(){return this.renderTarget.texture}setAutoResizeEnabled(a){this.autoResize=a}render(a,b,c,d,e){this.fullscreenMaterial.inputBuffer=b.texture,a.setRenderTarget(this.renderToScreen?null:this.renderTarget),a.render(this.scene,this.camera)}setSize(a,b){this.autoResize&&this.renderTarget.setSize(a,b)}initialize(a,b,c){void 0!==c&&(this.renderTarget.texture.type=c,c!==e.Zi?this.fullscreenMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1":null!==a&&a.outputColorSpace===e.nj&&(this.renderTarget.texture.colorSpace=e.nj))}},m=new e.Es,n=class extends g{constructor(a=!0,b=!0,c=!1){super("ClearPass",null,null),this.needsSwap=!1,this.color=a,this.depth=b,this.stencil=c,this.overrideClearColor=null,this.overrideClearAlpha=-1}setClearFlags(a,b,c){this.color=a,this.depth=b,this.stencil=c}getOverrideClearColor(){return this.overrideClearColor}setOverrideClearColor(a){this.overrideClearColor=a}getOverrideClearAlpha(){return this.overrideClearAlpha}setOverrideClearAlpha(a){this.overrideClearAlpha=a}render(a,b,c,d,e){let f=this.overrideClearColor,g=this.overrideClearAlpha,h=a.getClearAlpha(),i=null!==f,j=g>=0;i?(a.getClearColor(m),a.setClearColor(f,j?g:h)):j&&a.setClearAlpha(g),a.setRenderTarget(this.renderToScreen?null:b),a.clear(this.color,this.depth,this.stencil),i?a.setClearColor(m,h):j&&a.setClearAlpha(h)}},o=class extends g{constructor(a,b){super("MaskPass",a,b),this.needsSwap=!1,this.clearPass=new n(!1,!1,!0),this.inverse=!1}set mainScene(a){this.scene=a}set mainCamera(a){this.camera=a}get inverted(){return this.inverse}set inverted(a){this.inverse=a}get clear(){return this.clearPass.enabled}set clear(a){this.clearPass.enabled=a}getClearPass(){return this.clearPass}isInverted(){return this.inverted}setInverted(a){this.inverted=a}render(a,b,c,d,e){let f=a.getContext(),g=a.state.buffers,h=this.scene,i=this.camera,j=this.clearPass,k=+!this.inverted;g.color.setMask(!1),g.depth.setMask(!1),g.color.setLocked(!0),g.depth.setLocked(!0),g.stencil.setTest(!0),g.stencil.setOp(f.REPLACE,f.REPLACE,f.REPLACE),g.stencil.setFunc(f.ALWAYS,k,0xffffffff),g.stencil.setClear(1-k),g.stencil.setLocked(!0),this.clearPass.enabled&&(this.renderToScreen?j.render(a,null):(j.render(a,b),j.render(a,c))),this.renderToScreen?a.setRenderTarget(null):(a.setRenderTarget(b),a.render(h,i),a.setRenderTarget(c)),a.render(h,i),g.color.setLocked(!1),g.depth.setLocked(!1),g.stencil.setLocked(!1),g.stencil.setFunc(f.EQUAL,1,0xffffffff),g.stencil.setOp(f.KEEP,f.KEEP,f.KEEP),g.stencil.setLocked(!0)}},p=class{constructor(){this.startTime=performance.now(),this.previousTime=0,this.currentTime=0,this._delta=0,this._elapsed=0,this._fixedDelta=1e3/60,this.timescale=1,this.useFixedDelta=!1,this._autoReset=!1}get autoReset(){return this._autoReset}set autoReset(a){"u">typeof document&&void 0!==document.hidden&&(a?document.addEventListener("visibilitychange",this):document.removeEventListener("visibilitychange",this),this._autoReset=a)}get delta(){return .001*this._delta}get fixedDelta(){return .001*this._fixedDelta}set fixedDelta(a){this._fixedDelta=1e3*a}get elapsed(){return .001*this._elapsed}update(a){this.useFixedDelta?this._delta=this.fixedDelta:(this.previousTime=this.currentTime,this.currentTime=(void 0!==a?a:performance.now())-this.startTime,this._delta=this.currentTime-this.previousTime),this._delta*=this.timescale,this._elapsed+=this._delta}reset(){this._delta=0,this._elapsed=0,this.currentTime=performance.now()-this.startTime}getDelta(){return this.delta}getElapsed(){return this.elapsed}handleEvent(a){document.hidden||(this.currentTime=performance.now()-this.startTime)}dispose(){this.autoReset=!1}},q=class{constructor(a=null,{depthBuffer:b=!0,stencilBuffer:c=!1,multisampling:d=0,frameBufferType:f=e.Zi}={}){this.renderer=null,this.inputBuffer=this.createBuffer(b,c,f,d),this.outputBuffer=this.inputBuffer.clone(),this.copyPass=new l,this.depthRenderTarget=null,this.passes=[],this.timer=new p,this.autoRenderToScreen=!0,this.setRenderer(a)}get stableDepthTexture(){return null===this.depthRenderTarget?null:this.depthRenderTarget.depthTexture}get multisampling(){return this.inputBuffer.samples}set multisampling(a){let b=null===this.renderer?a:function(a,b){let c=a.getContext();if(b<=0||"function"!=typeof c.renderbufferStorageMultisample)return 0;let d=Math.min(b,c.getParameter(c.MAX_SAMPLES));if(d<=0)return 0;let e=c.getParameter(c.RENDERBUFFER_BINDING),f=c.createRenderbuffer();try{return c.bindRenderbuffer(c.RENDERBUFFER,f),c.renderbufferStorageMultisample(c.RENDERBUFFER,d,c.RGBA8,1,1),d}catch(a){return 0}finally{c.bindRenderbuffer(c.RENDERBUFFER,e),c.deleteRenderbuffer(f)}}(this.renderer,a);this.multisampling!==b&&(this.inputBuffer.samples=b,this.outputBuffer.samples=b,this.inputBuffer.dispose(),this.outputBuffer.dispose())}getTimer(){return this.timer}getRenderer(){return this.renderer}setRenderer(a){if(this.renderer=a,null!==a){let b=a.getSize(new e.wq),c=a.getContext().getContextAttributes().alpha,d=this.inputBuffer.texture.type;d===e.Zi&&a.outputColorSpace===e.nj&&(this.inputBuffer.texture.colorSpace=e.nj,this.outputBuffer.texture.colorSpace=e.nj,this.inputBuffer.dispose(),this.outputBuffer.dispose());let f=this.multisampling;for(let e of(this.multisampling=f,a.autoClear=!1,this.setSize(b.width,b.height),this.passes))e.initialize(a,c,d)}}replaceRenderer(a,b=!0){let c=this.renderer,d=c.domElement.parentNode;return this.setRenderer(a),b&&null!==d&&(d.removeChild(c.domElement),d.appendChild(a.domElement)),c}createDepthTexture(){let a=new e.ei;a.name="EffectComposer.InputDepth",this.inputBuffer.stencilBuffer?(a.format=e.nE,a.type=e.bH):a.type=e.h5;let b=new e.ei;b.format=a.format,b.type=a.type,b.name="EffectComposer.OutputDepth";let c=new e.ei;c.format=a.format,c.type=a.type,c.name="EffectComposer.StableDepth",this.inputBuffer.depthTexture=a,this.outputBuffer.depthTexture=b,this.inputBuffer.dispose(),this.outputBuffer.dispose();let{width:d,height:f}=this.inputBuffer;this.depthRenderTarget=new e.qL(d,f,{depthBuffer:!0,stencilBuffer:this.inputBuffer.stencilBuffer,depthTexture:c})}blitDepthBuffer(a){let b=this.renderer,c=this.depthRenderTarget,d=b.properties,e=b.getContext();b.setRenderTarget(c);let f=d.get(a).__webglFramebuffer,g=d.get(c).__webglFramebuffer,h=a.stencilBuffer?e.DEPTH_BUFFER_BIT|e.STENCIL_BUFFER_BIT:e.DEPTH_BUFFER_BIT;e.bindFramebuffer(e.READ_FRAMEBUFFER,f),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,g),e.blitFramebuffer(0,0,a.width,a.height,0,0,c.width,c.height,h,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),b.setRenderTarget(null)}deleteDepthTexture(){let a=this.stableDepthTexture;for(let b of this.passes)b.getDepthTexture()===a&&b.setDepthTexture(null);null!==this.depthRenderTarget&&(this.depthRenderTarget.dispose(),this.depthRenderTarget=null),null!==this.inputBuffer.depthTexture&&(this.inputBuffer.depthTexture.dispose(),this.inputBuffer.depthTexture=null),null!==this.outputBuffer.depthTexture&&(this.outputBuffer.depthTexture.dispose(),this.outputBuffer.depthTexture=null)}createBuffer(a,b,c,d){let f=this.renderer,g=null===f?new e.wq:f.getDrawingBufferSize(new e.wq),h=new e.qL(g.width,g.height,{minFilter:e.VV,magFilter:e.VV,samples:d,stencilBuffer:b,depthBuffer:a,type:c});return c===e.Zi&&null!==f&&f.outputColorSpace===e.nj&&(h.texture.colorSpace=e.nj),h.texture.name="EffectComposer.Buffer",h.texture.generateMipmaps=!1,h}setMainScene(a){for(let b of this.passes)b.mainScene=a}setMainCamera(a){for(let b of this.passes)b.mainCamera=a}addPass(a,b){let c=this.passes,d=this.renderer,f=d.getDrawingBufferSize(new e.wq),g=d.getContext().getContextAttributes().alpha,h=this.inputBuffer.texture.type;if(a.renderer=d,a.setSize(f.width,f.height),a.initialize(d,g,h),this.autoRenderToScreen&&(c.length>0&&(c[c.length-1].renderToScreen=!1),a.renderToScreen&&(this.autoRenderToScreen=!1)),void 0!==b?c.splice(b,0,a):c.push(a),this.autoRenderToScreen&&(c[c.length-1].renderToScreen=!0),a.needsDepthTexture||null!==this.depthRenderTarget)if(null===this.depthRenderTarget)for(let a of(this.createDepthTexture(),c))a.setDepthTexture(this.stableDepthTexture);else a.setDepthTexture(this.stableDepthTexture)}removePass(a){let b=this.passes,c=b.indexOf(a);if(-1!==c&&b.splice(c,1).length>0){let d=this.stableDepthTexture;null!==d&&(b.reduce((a,b)=>a||b.needsDepthTexture,!1)||(a.getDepthTexture()===d&&a.setDepthTexture(null),this.deleteDepthTexture())),this.autoRenderToScreen&&c===b.length&&(a.renderToScreen=!1,b.length>0&&(b[b.length-1].renderToScreen=!0))}}removeAllPasses(){let a=this.passes;this.deleteDepthTexture(),a.length>0&&(this.autoRenderToScreen&&(a[a.length-1].renderToScreen=!1),this.passes=[])}render(a){let b,c=this.renderer,d=this.copyPass,e=this.inputBuffer,f=this.outputBuffer,g=!1;for(let i of(void 0===a&&(this.timer.update(),a=this.timer.getDelta()),this.passes))if(i.enabled){if(i.render(c,e,f,a,g),i.needsDepthBlit&&null!==this.depthRenderTarget&&this.blitDepthBuffer(e),i.needsSwap){if(g){d.renderToScreen=i.renderToScreen;let b=c.getContext(),h=c.state.buffers.stencil;h.setFunc(b.NOTEQUAL,1,0xffffffff),d.render(c,e,f,a,g),h.setFunc(b.EQUAL,1,0xffffffff)}b=e,e=f,f=b}i instanceof o?g=!0:i instanceof h&&(g=!1)}}setSize(a,b,c){let d=this.renderer,f=d.getSize(new e.wq);(void 0===a||void 0===b)&&(a=f.width,b=f.height),(f.width!==a||f.height!==b)&&d.setSize(a,b,c);let g=d.getDrawingBufferSize(new e.wq);for(let a of(this.inputBuffer.setSize(g.width,g.height),this.outputBuffer.setSize(g.width,g.height),null!==this.depthRenderTarget&&this.depthRenderTarget.setSize(g.width,g.height),this.passes))a.setSize(g.width,g.height)}reset(){this.dispose(),this.autoRenderToScreen=!0}dispose(){for(let a of this.passes)a.dispose();this.deleteDepthTexture(),this.inputBuffer.dispose(),this.outputBuffer.dispose(),this.copyPass.dispose(),this.timer.dispose(),this.passes=[],g.fullscreenGeometry.dispose()}},r={NONE:0,DEPTH:1,CONVOLUTION:2},s={FRAGMENT_HEAD:"FRAGMENT_HEAD",FRAGMENT_MAIN_UV:"FRAGMENT_MAIN_UV",FRAGMENT_MAIN_IMAGE:"FRAGMENT_MAIN_IMAGE",VERTEX_HEAD:"VERTEX_HEAD",VERTEX_MAIN_SUPPORT:"VERTEX_MAIN_SUPPORT"},t=class{constructor(){this.shaderParts=new Map([[s.FRAGMENT_HEAD,null],[s.FRAGMENT_MAIN_UV,null],[s.FRAGMENT_MAIN_IMAGE,null],[s.VERTEX_HEAD,null],[s.VERTEX_MAIN_SUPPORT,null]]),this.defines=new Map,this.uniforms=new Map,this.blendModes=new Map,this.extensions=new Set,this.attributes=r.NONE,this.varyings=new Set,this.uvTransformation=!1,this.readDepth=!1,this.colorSpace=e.Rg}},u=!1,v=class{constructor(a=null){this.originalMaterials=new Map,this.material=null,this.materials=null,this.materialsBackSide=null,this.materialsDoubleSide=null,this.materialsFlatShaded=null,this.materialsFlatShadedBackSide=null,this.materialsFlatShadedDoubleSide=null,this.setMaterial(a),this.meshCount=0,this.replaceMaterial=a=>{if(a.isMesh){let b;if(a.material.flatShading)switch(a.material.side){case e.Vs:b=this.materialsFlatShadedDoubleSide;break;case e.tw:b=this.materialsFlatShadedBackSide;break;default:b=this.materialsFlatShaded}else switch(a.material.side){case e.Vs:b=this.materialsDoubleSide;break;case e.tw:b=this.materialsBackSide;break;default:b=this.materials}this.originalMaterials.set(a,a.material),a.isSkinnedMesh?a.material=b[2]:a.isInstancedMesh?a.material=b[1]:a.material=b[0],++this.meshCount}}}cloneMaterial(a){if(!(a instanceof e.Zg))return a.clone();let b=a.uniforms,c=new Map;for(let a in b){let d=b[a].value;d.isRenderTargetTexture&&(b[a].value=null,c.set(a,d))}let d=a.clone();for(let a of c)b[a[0]].value=a[1],d.uniforms[a[0]].value=a[1];return d}setMaterial(a){if(this.disposeMaterials(),this.material=a,null!==a){let b=this.materials=[this.cloneMaterial(a),this.cloneMaterial(a),this.cloneMaterial(a)];for(let c of b)c.uniforms=Object.assign({},a.uniforms),c.side=e.de;b[2].skinning=!0,this.materialsBackSide=b.map(b=>{let c=this.cloneMaterial(b);return c.uniforms=Object.assign({},a.uniforms),c.side=e.tw,c}),this.materialsDoubleSide=b.map(b=>{let c=this.cloneMaterial(b);return c.uniforms=Object.assign({},a.uniforms),c.side=e.Vs,c}),this.materialsFlatShaded=b.map(b=>{let c=this.cloneMaterial(b);return c.uniforms=Object.assign({},a.uniforms),c.flatShading=!0,c}),this.materialsFlatShadedBackSide=b.map(b=>{let c=this.cloneMaterial(b);return c.uniforms=Object.assign({},a.uniforms),c.flatShading=!0,c.side=e.tw,c}),this.materialsFlatShadedDoubleSide=b.map(b=>{let c=this.cloneMaterial(b);return c.uniforms=Object.assign({},a.uniforms),c.flatShading=!0,c.side=e.Vs,c})}}render(a,b,c){let d=a.shadowMap.enabled;if(a.shadowMap.enabled=!1,u){let d=this.originalMaterials;for(let e of(this.meshCount=0,b.traverse(this.replaceMaterial),a.render(b,c),d))e[0].material=e[1];this.meshCount!==d.size&&d.clear()}else{let d=b.overrideMaterial;b.overrideMaterial=this.material,a.render(b,c),b.overrideMaterial=d}a.shadowMap.enabled=d}disposeMaterials(){if(null!==this.material)for(let a of this.materials.concat(this.materialsBackSide).concat(this.materialsDoubleSide).concat(this.materialsFlatShaded).concat(this.materialsFlatShadedBackSide).concat(this.materialsFlatShadedDoubleSide))a.dispose()}dispose(){this.originalMaterials.clear(),this.disposeMaterials()}static get workaroundEnabled(){return u}static set workaroundEnabled(a){u=a}},w=class extends e.q7{constructor(a=null,b=-1,c=-1,d=1){super(),null!==a&&this.addEventListener("change",()=>a.setSize(this.baseSize.width,this.baseSize.height)),this.baseSize=new e.wq(1,1),this.preferredSize=new e.wq(b,c),this.target=this.preferredSize,this.s=d,this.effectiveSize=new e.wq,this.addEventListener("change",()=>this.updateEffectiveSize()),this.updateEffectiveSize()}updateEffectiveSize(){let a=this.baseSize,b=this.preferredSize,c=this.effectiveSize,d=this.scale;-1!==b.width?c.width=b.width:-1!==b.height?c.width=Math.round(b.height*(a.width/Math.max(a.height,1))):c.width=Math.round(a.width*d),-1!==b.height?c.height=b.height:-1!==b.width?c.height=Math.round(b.width/Math.max(a.width/Math.max(a.height,1),1)):c.height=Math.round(a.height*d)}get width(){return this.effectiveSize.width}set width(a){this.preferredWidth=a}get height(){return this.effectiveSize.height}set height(a){this.preferredHeight=a}getWidth(){return this.width}getHeight(){return this.height}get scale(){return this.s}set scale(a){this.s!==a&&(this.s=a,this.preferredSize.setScalar(-1),this.dispatchEvent({type:"change"}))}getScale(){return this.scale}setScale(a){this.scale=a}get baseWidth(){return this.baseSize.width}set baseWidth(a){this.baseSize.width!==a&&(this.baseSize.width=a,this.dispatchEvent({type:"change"}))}getBaseWidth(){return this.baseWidth}setBaseWidth(a){this.baseWidth=a}get baseHeight(){return this.baseSize.height}set baseHeight(a){this.baseSize.height!==a&&(this.baseSize.height=a,this.dispatchEvent({type:"change"}))}getBaseHeight(){return this.baseHeight}setBaseHeight(a){this.baseHeight=a}setBaseSize(a,b){(this.baseSize.width!==a||this.baseSize.height!==b)&&(this.baseSize.set(a,b),this.dispatchEvent({type:"change"}))}get preferredWidth(){return this.preferredSize.width}set preferredWidth(a){this.preferredSize.width!==a&&(this.preferredSize.width=a,this.dispatchEvent({type:"change"}))}getPreferredWidth(){return this.preferredWidth}setPreferredWidth(a){this.preferredWidth=a}get preferredHeight(){return this.preferredSize.height}set preferredHeight(a){this.preferredSize.height!==a&&(this.preferredSize.height=a,this.dispatchEvent({type:"change"}))}getPreferredHeight(){return this.preferredHeight}setPreferredHeight(a){this.preferredHeight=a}setPreferredSize(a,b){(this.preferredSize.width!==a||this.preferredSize.height!==b)&&(this.preferredSize.set(a,b),this.dispatchEvent({type:"change"}))}copy(a){this.s=a.scale,this.baseSize.set(a.baseWidth,a.baseHeight),this.preferredSize.set(a.preferredWidth,a.preferredHeight),this.dispatchEvent({type:"change"})}static get AUTO_SIZE(){return -1}},x=new class{constructor(a=0){this.nextId=a}getNextId(){return this.nextId++}reset(a=0){return this.nextId=a,this}}(2),y=class extends Set{constructor(a,b=x.getNextId()){super(),this.exclusive=!1,this._layer=b,(this._layer<1||this._layer>31)&&(console.warn("Layer out of range, resetting to 2"),x.reset(2),this._layer=x.getNextId()),void 0!==a&&this.set(a)}get layer(){return this._layer}set layer(a){let b=this._layer;for(let c of this)c.layers.disable(b),c.layers.enable(a);this._layer=a}getLayer(){return this.layer}setLayer(a){this.layer=a}isExclusive(){return this.exclusive}setExclusive(a){this.exclusive=a}clear(){let a=this.layer;for(let b of this)b.layers.disable(a);return super.clear()}set(a){for(let b of(this.clear(),a))this.add(b);return this}indexOf(a){return this.has(a)?0:-1}add(a){return this.exclusive?a.layers.set(this.layer):a.layers.enable(this.layer),super.add(a)}delete(a){return this.has(a)&&a.layers.disable(this.layer),super.delete(a)}toggle(a){let b;return this.has(a)?(this.delete(a),b=!1):(this.add(a),b=!0),b}setVisible(a){for(let b of this)a?b.layers.enable(0):b.layers.disable(0);return this}},z={SKIP:9,SET:30,ADD:0,ALPHA:1,AVERAGE:2,COLOR:3,COLOR_BURN:4,COLOR_DODGE:5,DARKEN:6,DIFFERENCE:7,DIVIDE:8,DST:9,EXCLUSION:10,HARD_LIGHT:11,HARD_MIX:12,HUE:13,INVERT:14,INVERT_RGB:15,LIGHTEN:16,LINEAR_BURN:17,LINEAR_DODGE:18,LINEAR_LIGHT:19,LUMINOSITY:20,MULTIPLY:21,NEGATION:22,NORMAL:23,OVERLAY:24,PIN_LIGHT:25,REFLECT:26,SATURATION:27,SCREEN:28,SOFT_LIGHT:29,SRC:30,SUBTRACT:31,VIVID_LIGHT:32},A=new Map([[z.ADD,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb+src.rgb;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.ALPHA,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){return mix(dst,src,src.a*opacity);}"],[z.AVERAGE,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=(dst.rgb+src.rgb)*0.5;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.COLOR,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(b.xy,a.z));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.COLOR_BURN,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=dst.rgb,b=src.rgb;vec3 c=mix(step(0.0,b)*(1.0-min(vec3(1.0),(1.0-a)/max(b,1e-9))),vec3(1.0),step(1.0,a));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.COLOR_DODGE,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=dst.rgb,b=src.rgb;vec3 c=step(0.0,a)*mix(min(vec3(1.0),a/max(1.0-b,1e-9)),vec3(1.0),step(1.0,b));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.DARKEN,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=min(dst.rgb,src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.DIFFERENCE,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=abs(dst.rgb-src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.DIVIDE,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb/max(src.rgb,1e-9);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.DST,null],[z.EXCLUSION,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb+src.rgb-2.0*dst.rgb*src.rgb;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.HARD_LIGHT,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=min(dst.rgb,1.0);vec3 b=min(src.rgb,1.0);vec3 c=mix(2.0*a*b,1.0-2.0*(1.0-a)*(1.0-b),step(0.5,b));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.HARD_MIX,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=step(1.0,dst.rgb+src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.HUE,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(b.x,a.yz));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.INVERT,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(1.0-src.rgb,0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.INVERT_RGB,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=src.rgb*max(1.0-dst.rgb,0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.LIGHTEN,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(dst.rgb,src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.LINEAR_BURN,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=clamp(src.rgb+dst.rgb-1.0,0.0,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.LINEAR_DODGE,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=min(dst.rgb+src.rgb,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.LINEAR_LIGHT,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=clamp(2.0*src.rgb+dst.rgb-1.0,0.0,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.LUMINOSITY,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(a.xy,b.z));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.MULTIPLY,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb*src.rgb;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.NEGATION,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(1.0-abs(1.0-dst.rgb-src.rgb),0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.NORMAL,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){return mix(dst,src,opacity);}"],[z.OVERLAY,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=2.0*src.rgb*dst.rgb;vec3 b=1.0-2.0*(1.0-src.rgb)*(1.0-dst.rgb);vec3 c=mix(a,b,step(0.5,dst.rgb));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.PIN_LIGHT,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 src2=2.0*src.rgb;vec3 c=mix(mix(src2,dst.rgb,step(0.5*dst.rgb,src.rgb)),max(src2-1.0,vec3(0.0)),step(dst.rgb,src2-1.0));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.REFLECT,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=min(dst.rgb*dst.rgb/max(1.0-src.rgb,1e-9),1.0);vec3 c=mix(a,src.rgb,step(1.0,src.rgb));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.SATURATION,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(a.x,b.y,a.z));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.SCREEN,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb+src.rgb-min(dst.rgb*src.rgb,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.SOFT_LIGHT,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 src2=2.0*src.rgb;vec3 d=dst.rgb+(src2-1.0);vec3 w=step(0.5,src.rgb);vec3 a=dst.rgb-(1.0-src2)*dst.rgb*(1.0-dst.rgb);vec3 b=mix(d*(sqrt(dst.rgb)-dst.rgb),d*dst.rgb*((16.0*dst.rgb-12.0)*dst.rgb+3.0),w*(1.0-step(0.25,dst.rgb)));vec3 c=mix(a,b,w);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.SRC,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){return src;}"],[z.SUBTRACT,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(dst.rgb-src.rgb,0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"],[z.VIVID_LIGHT,"vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=mix(max(1.0-min((1.0-dst.rgb)/(2.0*src.rgb),1.0),0.0),min(dst.rgb/(2.0*(1.0-src.rgb)),1.0),step(0.5,src.rgb));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}"]]),B=class extends e.q7{constructor(a,b=1){super(),this._blendFunction=a,this.opacity=new e.MY(b)}getOpacity(){return this.opacity.value}setOpacity(a){this.opacity.value=a}get blendFunction(){return this._blendFunction}set blendFunction(a){this._blendFunction=a,this.dispatchEvent({type:"change"})}getBlendFunction(){return this.blendFunction}setBlendFunction(a){this.blendFunction=a}getShaderCode(){return A.get(this.blendFunction)}};e.Nk;var C=class extends e.q7{constructor(a,b,{attributes:c=r.NONE,blendFunction:d=z.NORMAL,defines:f=new Map,uniforms:g=new Map,extensions:h=null,vertexShader:i=null}={}){super(),this.name=a,this.renderer=null,this.attributes=c,this.fragmentShader=b,this.vertexShader=i,this.defines=f,this.uniforms=g,this.extensions=h,this.blendMode=new B(d),this.blendMode.addEventListener("change",a=>this.setChanged()),this._inputColorSpace=e.Rg,this._outputColorSpace=e.Ik}get inputColorSpace(){return this._inputColorSpace}set inputColorSpace(a){this._inputColorSpace=a,this.setChanged()}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(a){this._outputColorSpace=a,this.setChanged()}set mainScene(a){}set mainCamera(a){}getName(){return this.name}setRenderer(a){this.renderer=a}getDefines(){return this.defines}getUniforms(){return this.uniforms}getExtensions(){return this.extensions}getBlendMode(){return this.blendMode}getAttributes(){return this.attributes}setAttributes(a){this.attributes=a,this.setChanged()}getFragmentShader(){return this.fragmentShader}setFragmentShader(a){this.fragmentShader=a,this.setChanged()}getVertexShader(){return this.vertexShader}setVertexShader(a){this.vertexShader=a,this.setChanged()}setChanged(){this.dispatchEvent({type:"change"})}setDepthTexture(a,b=e.Yx){}update(a,b,c){}setSize(a,b){}initialize(a,b,c){}dispose(){for(let a of Object.keys(this)){let b=this[a];(b instanceof e.qL||b instanceof e.C2||b instanceof e.Sk||b instanceof g)&&this[a].dispose()}}},D=`#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;void main(){vec4 sum=texture2D(inputBuffer,vUv0);sum+=texture2D(inputBuffer,vUv1);sum+=texture2D(inputBuffer,vUv2);sum+=texture2D(inputBuffer,vUv3);gl_FragColor=sum*0.25;
#include <colorspace_fragment>
}`,E=[new Float32Array([0,0]),new Float32Array([0,1,1]),new Float32Array([0,1,1,2]),new Float32Array([0,1,2,2,3]),new Float32Array([0,1,2,3,4,4,5]),new Float32Array([0,1,2,3,4,5,7,8,9,10])],F=class extends e.Zg{constructor(a=new e.$i){super({name:"KawaseBlurMaterial",uniforms:{inputBuffer:new e.MY(null),texelSize:new e.MY(new e.$i),scale:new e.MY(1),kernel:new e.MY(0)},blending:e.A1,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:D,vertexShader:"uniform vec4 texelSize;uniform float kernel;uniform float scale;varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;void main(){vec2 uv=position.xy*0.5+0.5;vec2 dUv=(texelSize.xy*vec2(kernel)+texelSize.zw)*scale;vUv0=vec2(uv.x-dUv.x,uv.y+dUv.y);vUv1=vec2(uv.x+dUv.x,uv.y+dUv.y);vUv2=vec2(uv.x+dUv.x,uv.y-dUv.y);vUv3=vec2(uv.x-dUv.x,uv.y-dUv.y);gl_Position=vec4(position.xy,1.0,1.0);}"}),this.setTexelSize(a.x,a.y),this.kernelSize=2}set inputBuffer(a){this.uniforms.inputBuffer.value=a}setInputBuffer(a){this.inputBuffer=a}get kernelSequence(){return E[this.kernelSize]}get scale(){return this.uniforms.scale.value}set scale(a){this.uniforms.scale.value=a}getScale(){return this.uniforms.scale.value}setScale(a){this.uniforms.scale.value=a}getKernel(){return null}get kernel(){return this.uniforms.kernel.value}set kernel(a){this.uniforms.kernel.value=a}setKernel(a){this.kernel=a}setTexelSize(a,b){this.uniforms.texelSize.value.set(a,b,.5*a,.5*b)}setSize(a,b){let c=1/a,d=1/b;this.uniforms.texelSize.value.set(c,d,.5*c,.5*d)}},G=class extends g{constructor({kernelSize:a=2,resolutionScale:b=.5,width:c=w.AUTO_SIZE,height:d=w.AUTO_SIZE,resolutionX:f=c,resolutionY:g=d}={}){super("KawaseBlurPass"),this.renderTargetA=new e.qL(1,1,{depthBuffer:!1}),this.renderTargetA.texture.name="Blur.Target.A",this.renderTargetB=this.renderTargetA.clone(),this.renderTargetB.texture.name="Blur.Target.B";let h=this.resolution=new w(this,f,g,b);h.addEventListener("change",a=>this.setSize(h.baseWidth,h.baseHeight)),this._blurMaterial=new F,this._blurMaterial.kernelSize=a,this.copyMaterial=new k}getResolution(){return this.resolution}get blurMaterial(){return this._blurMaterial}set blurMaterial(a){this._blurMaterial=a}get dithering(){return this.copyMaterial.dithering}set dithering(a){this.copyMaterial.dithering=a}get kernelSize(){return this.blurMaterial.kernelSize}set kernelSize(a){this.blurMaterial.kernelSize=a}get width(){return this.resolution.width}set width(a){this.resolution.preferredWidth=a}get height(){return this.resolution.height}set height(a){this.resolution.preferredHeight=a}get scale(){return this.blurMaterial.scale}set scale(a){this.blurMaterial.scale=a}getScale(){return this.blurMaterial.scale}setScale(a){this.blurMaterial.scale=a}getKernelSize(){return this.kernelSize}setKernelSize(a){this.kernelSize=a}getResolutionScale(){return this.resolution.scale}setResolutionScale(a){this.resolution.scale=a}render(a,b,c,d,e){let f=this.scene,g=this.camera,h=this.renderTargetA,i=this.renderTargetB,j=this.blurMaterial,k=j.kernelSequence,l=b;this.fullscreenMaterial=j;for(let b=0,c=k.length;b<c;++b){let c=(1&b)==0?h:i;j.kernel=k[b],j.inputBuffer=l.texture,a.setRenderTarget(c),a.render(f,g),l=c}this.fullscreenMaterial=this.copyMaterial,this.copyMaterial.inputBuffer=l.texture,a.setRenderTarget(this.renderToScreen?null:c),a.render(f,g)}setSize(a,b){let c=this.resolution;c.setBaseSize(a,b);let d=c.width,e=c.height;this.renderTargetA.setSize(d,e),this.renderTargetB.setSize(d,e),this.blurMaterial.setSize(a,b)}initialize(a,b,c){void 0!==c&&(this.renderTargetA.texture.type=c,this.renderTargetB.texture.type=c,c!==e.Zi?(this.blurMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1",this.copyMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1"):null!==a&&a.outputColorSpace===e.nj&&(this.renderTargetA.texture.colorSpace=e.nj,this.renderTargetB.texture.colorSpace=e.nj))}static get AUTO_SIZE(){return w.AUTO_SIZE}},H=`#include <common>
#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
#ifdef RANGE
uniform vec2 range;
#elif defined(THRESHOLD)
uniform float threshold;uniform float smoothing;
#endif
varying vec2 vUv;void main(){vec4 texel=texture2D(inputBuffer,vUv);float l=luminance(texel.rgb);float mask=1.0;
#ifdef RANGE
float low=step(range.x,l);float high=step(l,range.y);mask=low*high;
#elif defined(THRESHOLD)
mask=smoothstep(threshold,threshold+smoothing,l);
#endif
#ifdef COLOR
gl_FragColor=texel*mask;
#else
gl_FragColor=vec4(l*mask);
#endif
}`,I=class extends e.Zg{constructor(a=!1,b=null){super({name:"LuminanceMaterial",defines:{THREE_REVISION:e.Tu.replace(/\D+/g,"")},uniforms:{inputBuffer:new e.MY(null),threshold:new e.MY(0),smoothing:new e.MY(1),range:new e.MY(null)},blending:e.A1,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:H,vertexShader:j}),this.colorOutput=a,this.luminanceRange=b}set inputBuffer(a){this.uniforms.inputBuffer.value=a}setInputBuffer(a){this.uniforms.inputBuffer.value=a}get threshold(){return this.uniforms.threshold.value}set threshold(a){this.smoothing>0||a>0?this.defines.THRESHOLD="1":delete this.defines.THRESHOLD,this.uniforms.threshold.value=a}getThreshold(){return this.threshold}setThreshold(a){this.threshold=a}get smoothing(){return this.uniforms.smoothing.value}set smoothing(a){this.threshold>0||a>0?this.defines.THRESHOLD="1":delete this.defines.THRESHOLD,this.uniforms.smoothing.value=a}getSmoothingFactor(){return this.smoothing}setSmoothingFactor(a){this.smoothing=a}get useThreshold(){return this.threshold>0||this.smoothing>0}set useThreshold(a){}get colorOutput(){return void 0!==this.defines.COLOR}set colorOutput(a){a?this.defines.COLOR="1":delete this.defines.COLOR,this.needsUpdate=!0}isColorOutputEnabled(a){return this.colorOutput}setColorOutputEnabled(a){this.colorOutput=a}get useRange(){return null!==this.luminanceRange}set useRange(a){this.luminanceRange=null}get luminanceRange(){return this.uniforms.range.value}set luminanceRange(a){null!==a?this.defines.RANGE="1":delete this.defines.RANGE,this.uniforms.range.value=a,this.needsUpdate=!0}getLuminanceRange(){return this.luminanceRange}setLuminanceRange(a){this.luminanceRange=a}},J=class extends g{constructor({renderTarget:a,luminanceRange:b,colorOutput:c,resolutionScale:d=1,width:f=w.AUTO_SIZE,height:g=w.AUTO_SIZE,resolutionX:h=f,resolutionY:i=g}={}){super("LuminancePass"),this.fullscreenMaterial=new I(c,b),this.needsSwap=!1,this.renderTarget=a,void 0===this.renderTarget&&(this.renderTarget=new e.qL(1,1,{depthBuffer:!1}),this.renderTarget.texture.name="LuminancePass.Target");let j=this.resolution=new w(this,h,i,d);j.addEventListener("change",a=>this.setSize(j.baseWidth,j.baseHeight))}get texture(){return this.renderTarget.texture}getTexture(){return this.renderTarget.texture}getResolution(){return this.resolution}render(a,b,c,d,e){this.fullscreenMaterial.inputBuffer=b.texture,a.setRenderTarget(this.renderToScreen?null:this.renderTarget),a.render(this.scene,this.camera)}setSize(a,b){let c=this.resolution;c.setBaseSize(a,b),this.renderTarget.setSize(c.width,c.height)}initialize(a,b,c){void 0!==c&&c!==e.Zi&&(this.renderTarget.texture.type=c,this.fullscreenMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1")}},K=`#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
#define WEIGHT_INNER 0.125
#define WEIGHT_OUTER 0.05556
varying vec2 vUv;varying vec2 vUv00;varying vec2 vUv01;varying vec2 vUv02;varying vec2 vUv03;varying vec2 vUv04;varying vec2 vUv05;varying vec2 vUv06;varying vec2 vUv07;varying vec2 vUv08;varying vec2 vUv09;varying vec2 vUv10;varying vec2 vUv11;float clampToBorder(const in vec2 uv){return float(uv.s>=0.0&&uv.s<=1.0&&uv.t>=0.0&&uv.t<=1.0);}void main(){vec4 c=vec4(0.0);vec4 w=WEIGHT_INNER*vec4(clampToBorder(vUv00),clampToBorder(vUv01),clampToBorder(vUv02),clampToBorder(vUv03));c+=w.x*texture2D(inputBuffer,vUv00);c+=w.y*texture2D(inputBuffer,vUv01);c+=w.z*texture2D(inputBuffer,vUv02);c+=w.w*texture2D(inputBuffer,vUv03);w=WEIGHT_OUTER*vec4(clampToBorder(vUv04),clampToBorder(vUv05),clampToBorder(vUv06),clampToBorder(vUv07));c+=w.x*texture2D(inputBuffer,vUv04);c+=w.y*texture2D(inputBuffer,vUv05);c+=w.z*texture2D(inputBuffer,vUv06);c+=w.w*texture2D(inputBuffer,vUv07);w=WEIGHT_OUTER*vec4(clampToBorder(vUv08),clampToBorder(vUv09),clampToBorder(vUv10),clampToBorder(vUv11));c+=w.x*texture2D(inputBuffer,vUv08);c+=w.y*texture2D(inputBuffer,vUv09);c+=w.z*texture2D(inputBuffer,vUv10);c+=w.w*texture2D(inputBuffer,vUv11);c+=WEIGHT_OUTER*texture2D(inputBuffer,vUv);gl_FragColor=c;
#include <colorspace_fragment>
}`,L=class extends e.Zg{constructor(){super({name:"DownsamplingMaterial",uniforms:{inputBuffer:new e.MY(null),texelSize:new e.MY(new e.wq)},blending:e.A1,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:K,vertexShader:"uniform vec2 texelSize;varying vec2 vUv;varying vec2 vUv00;varying vec2 vUv01;varying vec2 vUv02;varying vec2 vUv03;varying vec2 vUv04;varying vec2 vUv05;varying vec2 vUv06;varying vec2 vUv07;varying vec2 vUv08;varying vec2 vUv09;varying vec2 vUv10;varying vec2 vUv11;void main(){vUv=position.xy*0.5+0.5;vUv00=vUv+texelSize*vec2(-1.0,1.0);vUv01=vUv+texelSize*vec2(1.0,1.0);vUv02=vUv+texelSize*vec2(-1.0,-1.0);vUv03=vUv+texelSize*vec2(1.0,-1.0);vUv04=vUv+texelSize*vec2(-2.0,2.0);vUv05=vUv+texelSize*vec2(0.0,2.0);vUv06=vUv+texelSize*vec2(2.0,2.0);vUv07=vUv+texelSize*vec2(-2.0,0.0);vUv08=vUv+texelSize*vec2(2.0,0.0);vUv09=vUv+texelSize*vec2(-2.0,-2.0);vUv10=vUv+texelSize*vec2(0.0,-2.0);vUv11=vUv+texelSize*vec2(2.0,-2.0);gl_Position=vec4(position.xy,1.0,1.0);}"})}set inputBuffer(a){this.uniforms.inputBuffer.value=a}setSize(a,b){this.uniforms.texelSize.value.set(1/a,1/b)}},M=`#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;uniform mediump sampler2D supportBuffer;
#else
uniform lowp sampler2D inputBuffer;uniform lowp sampler2D supportBuffer;
#endif
uniform float radius;varying vec2 vUv;varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;varying vec2 vUv4;varying vec2 vUv5;varying vec2 vUv6;varying vec2 vUv7;void main(){vec4 c=vec4(0.0);c+=texture2D(inputBuffer,vUv0)*0.0625;c+=texture2D(inputBuffer,vUv1)*0.125;c+=texture2D(inputBuffer,vUv2)*0.0625;c+=texture2D(inputBuffer,vUv3)*0.125;c+=texture2D(inputBuffer,vUv)*0.25;c+=texture2D(inputBuffer,vUv4)*0.125;c+=texture2D(inputBuffer,vUv5)*0.0625;c+=texture2D(inputBuffer,vUv6)*0.125;c+=texture2D(inputBuffer,vUv7)*0.0625;vec4 baseColor=texture2D(supportBuffer,vUv);gl_FragColor=mix(baseColor,c,radius);
#include <colorspace_fragment>
}`,N=class extends e.Zg{constructor(){super({name:"UpsamplingMaterial",uniforms:{inputBuffer:new e.MY(null),supportBuffer:new e.MY(null),texelSize:new e.MY(new e.wq),radius:new e.MY(.85)},blending:e.A1,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:M,vertexShader:"uniform vec2 texelSize;varying vec2 vUv;varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;varying vec2 vUv4;varying vec2 vUv5;varying vec2 vUv6;varying vec2 vUv7;void main(){vUv=position.xy*0.5+0.5;vUv0=vUv+texelSize*vec2(-1.0,1.0);vUv1=vUv+texelSize*vec2(0.0,1.0);vUv2=vUv+texelSize*vec2(1.0,1.0);vUv3=vUv+texelSize*vec2(-1.0,0.0);vUv4=vUv+texelSize*vec2(1.0,0.0);vUv5=vUv+texelSize*vec2(-1.0,-1.0);vUv6=vUv+texelSize*vec2(0.0,-1.0);vUv7=vUv+texelSize*vec2(1.0,-1.0);gl_Position=vec4(position.xy,1.0,1.0);}"})}set inputBuffer(a){this.uniforms.inputBuffer.value=a}set supportBuffer(a){this.uniforms.supportBuffer.value=a}get radius(){return this.uniforms.radius.value}set radius(a){this.uniforms.radius.value=a}setSize(a,b){this.uniforms.texelSize.value.set(1/a,1/b)}},O=class extends g{constructor(){super("MipmapBlurPass"),this.needsSwap=!1,this.renderTarget=new e.qL(1,1,{depthBuffer:!1}),this.renderTarget.texture.name="Upsampling.Mipmap0",this.downsamplingMipmaps=[],this.upsamplingMipmaps=[],this.downsamplingMaterial=new L,this.upsamplingMaterial=new N,this.resolution=new e.wq}get texture(){return this.renderTarget.texture}get levels(){return this.downsamplingMipmaps.length}set levels(a){if(this.levels!==a){let b=this.renderTarget;this.dispose(),this.downsamplingMipmaps=[],this.upsamplingMipmaps=[];for(let c=0;c<a;++c){let a=b.clone();a.texture.name="Downsampling.Mipmap"+c,this.downsamplingMipmaps.push(a)}this.upsamplingMipmaps.push(b);for(let c=1,d=a-1;c<d;++c){let a=b.clone();a.texture.name="Upsampling.Mipmap"+c,this.upsamplingMipmaps.push(a)}this.setSize(this.resolution.x,this.resolution.y)}}get radius(){return this.upsamplingMaterial.radius}set radius(a){this.upsamplingMaterial.radius=a}render(a,b,c,d,e){let{scene:f,camera:g}=this,{downsamplingMaterial:h,upsamplingMaterial:i}=this,{downsamplingMipmaps:j,upsamplingMipmaps:k}=this,l=b;this.fullscreenMaterial=h;for(let b=0,c=j.length;b<c;++b){let c=j[b];h.setSize(l.width,l.height),h.inputBuffer=l.texture,a.setRenderTarget(c),a.render(f,g),l=c}this.fullscreenMaterial=i;for(let b=k.length-1;b>=0;--b){let c=k[b];i.setSize(l.width,l.height),i.inputBuffer=l.texture,i.supportBuffer=j[b].texture,a.setRenderTarget(c),a.render(f,g),l=c}}setSize(a,b){let c=this.resolution;c.set(a,b);let d=c.width,e=c.height;for(let a=0,b=this.downsamplingMipmaps.length;a<b;++a)d=Math.round(.5*d),e=Math.round(.5*e),this.downsamplingMipmaps[a].setSize(d,e),a<this.upsamplingMipmaps.length&&this.upsamplingMipmaps[a].setSize(d,e)}initialize(a,b,c){if(void 0!==c){let b=this.downsamplingMipmaps.concat(this.upsamplingMipmaps);for(let a of b)a.texture.type=c;if(c!==e.Zi)this.downsamplingMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1",this.upsamplingMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1";else if(null!==a&&a.outputColorSpace===e.nj)for(let a of b)a.texture.colorSpace=e.nj}}dispose(){for(let a of(super.dispose(),this.downsamplingMipmaps.concat(this.upsamplingMipmaps)))a.dispose()}},P=`#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D map;
#else
uniform lowp sampler2D map;
#endif
uniform float intensity;void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){outputColor=texture2D(map,uv)*intensity;}`,Q=class extends C{constructor({blendFunction:a=z.SCREEN,luminanceThreshold:b=1,luminanceSmoothing:c=.03,mipmapBlur:d=!0,intensity:f=1,radius:g=.85,levels:h=8,kernelSize:i=3,resolutionScale:j=.5,width:k=w.AUTO_SIZE,height:l=w.AUTO_SIZE,resolutionX:m=k,resolutionY:n=l}={}){super("BloomEffect",P,{blendFunction:a,uniforms:new Map([["map",new e.MY(null)],["intensity",new e.MY(f)]])}),this.renderTarget=new e.qL(1,1,{depthBuffer:!1}),this.renderTarget.texture.name="Bloom.Target",this.blurPass=new G({kernelSize:i}),this.luminancePass=new J({colorOutput:!0}),this.luminanceMaterial.threshold=b,this.luminanceMaterial.smoothing=c,this.mipmapBlurPass=new O,this.mipmapBlurPass.enabled=d,this.mipmapBlurPass.radius=g,this.mipmapBlurPass.levels=h,this.uniforms.get("map").value=d?this.mipmapBlurPass.texture:this.renderTarget.texture;let o=this.resolution=new w(this,m,n,j);o.addEventListener("change",a=>this.setSize(o.baseWidth,o.baseHeight))}get texture(){return this.mipmapBlurPass.enabled?this.mipmapBlurPass.texture:this.renderTarget.texture}getTexture(){return this.texture}getResolution(){return this.resolution}getBlurPass(){return this.blurPass}getLuminancePass(){return this.luminancePass}get luminanceMaterial(){return this.luminancePass.fullscreenMaterial}getLuminanceMaterial(){return this.luminancePass.fullscreenMaterial}get width(){return this.resolution.width}set width(a){this.resolution.preferredWidth=a}get height(){return this.resolution.height}set height(a){this.resolution.preferredHeight=a}get dithering(){return this.blurPass.dithering}set dithering(a){this.blurPass.dithering=a}get kernelSize(){return this.blurPass.kernelSize}set kernelSize(a){this.blurPass.kernelSize=a}get distinction(){return console.warn(this.name,"distinction was removed"),1}set distinction(a){console.warn(this.name,"distinction was removed")}get intensity(){return this.uniforms.get("intensity").value}set intensity(a){this.uniforms.get("intensity").value=a}getIntensity(){return this.intensity}setIntensity(a){this.intensity=a}getResolutionScale(){return this.resolution.scale}setResolutionScale(a){this.resolution.scale=a}update(a,b,c){let d=this.renderTarget,e=this.luminancePass;e.enabled?(e.render(a,b),this.mipmapBlurPass.enabled?this.mipmapBlurPass.render(a,e.renderTarget):this.blurPass.render(a,e.renderTarget,d)):this.mipmapBlurPass.enabled?this.mipmapBlurPass.render(a,b):this.blurPass.render(a,b,d)}setSize(a,b){let c=this.resolution;c.setBaseSize(a,b),this.renderTarget.setSize(c.width,c.height),this.blurPass.resolution.copy(c),this.luminancePass.setSize(a,b),this.mipmapBlurPass.setSize(a,b)}initialize(a,b,c){this.blurPass.initialize(a,b,c),this.luminancePass.initialize(a,b,c),this.mipmapBlurPass.initialize(a,b,c),void 0!==c&&(this.renderTarget.texture.type=c,null!==a&&a.outputColorSpace===e.nj&&(this.renderTarget.texture.colorSpace=e.nj))}};e.Zg;e.Zg;e.Zg;var R=class extends g{constructor(a,b="inputBuffer"){super("ShaderPass"),this.fullscreenMaterial=a,this.input=b}setInput(a){this.input=a}render(a,b,c,d,e){let f=this.fullscreenMaterial.uniforms;null!==b&&void 0!==f&&void 0!==f[this.input]&&(f[this.input].value=b.texture),a.setRenderTarget(this.renderToScreen?null:c),a.render(this.scene,this.camera)}initialize(a,b,c){void 0!==c&&c!==e.Zi&&(this.fullscreenMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1")}},S=`#define QUALITY(q) ((q) < 5 ? 1.0 : ((q) > 5 ? ((q) < 10 ? 2.0 : ((q) < 11 ? 4.0 : 8.0)) : 1.5))
#define ONE_OVER_TWELVE 0.08333333333333333
varying vec2 vUvDown;varying vec2 vUvUp;varying vec2 vUvLeft;varying vec2 vUvRight;varying vec2 vUvDownLeft;varying vec2 vUvUpRight;varying vec2 vUvUpLeft;varying vec2 vUvDownRight;vec4 fxaa(const in vec4 inputColor,const in vec2 uv){float lumaCenter=luminance(inputColor.rgb);float lumaDown=luminance(texture2D(inputBuffer,vUvDown).rgb);float lumaUp=luminance(texture2D(inputBuffer,vUvUp).rgb);float lumaLeft=luminance(texture2D(inputBuffer,vUvLeft).rgb);float lumaRight=luminance(texture2D(inputBuffer,vUvRight).rgb);float lumaMin=min(lumaCenter,min(min(lumaDown,lumaUp),min(lumaLeft,lumaRight)));float lumaMax=max(lumaCenter,max(max(lumaDown,lumaUp),max(lumaLeft,lumaRight)));float lumaRange=lumaMax-lumaMin;if(lumaRange<max(EDGE_THRESHOLD_MIN,lumaMax*EDGE_THRESHOLD_MAX)){return inputColor;}float lumaDownLeft=luminance(texture2D(inputBuffer,vUvDownLeft).rgb);float lumaUpRight=luminance(texture2D(inputBuffer,vUvUpRight).rgb);float lumaUpLeft=luminance(texture2D(inputBuffer,vUvUpLeft).rgb);float lumaDownRight=luminance(texture2D(inputBuffer,vUvDownRight).rgb);float lumaDownUp=lumaDown+lumaUp;float lumaLeftRight=lumaLeft+lumaRight;float lumaLeftCorners=lumaDownLeft+lumaUpLeft;float lumaDownCorners=lumaDownLeft+lumaDownRight;float lumaRightCorners=lumaDownRight+lumaUpRight;float lumaUpCorners=lumaUpRight+lumaUpLeft;float edgeHorizontal=(abs(-2.0*lumaLeft+lumaLeftCorners)+abs(-2.0*lumaCenter+lumaDownUp)*2.0+abs(-2.0*lumaRight+lumaRightCorners));float edgeVertical=(abs(-2.0*lumaUp+lumaUpCorners)+abs(-2.0*lumaCenter+lumaLeftRight)*2.0+abs(-2.0*lumaDown+lumaDownCorners));bool isHorizontal=(edgeHorizontal>=edgeVertical);float stepLength=isHorizontal?texelSize.y:texelSize.x;float luma1=isHorizontal?lumaDown:lumaLeft;float luma2=isHorizontal?lumaUp:lumaRight;float gradient1=abs(luma1-lumaCenter);float gradient2=abs(luma2-lumaCenter);bool is1Steepest=gradient1>=gradient2;float gradientScaled=0.25*max(gradient1,gradient2);float lumaLocalAverage=0.0;if(is1Steepest){stepLength=-stepLength;lumaLocalAverage=0.5*(luma1+lumaCenter);}else{lumaLocalAverage=0.5*(luma2+lumaCenter);}vec2 currentUv=uv;if(isHorizontal){currentUv.y+=stepLength*0.5;}else{currentUv.x+=stepLength*0.5;}vec2 offset=isHorizontal?vec2(texelSize.x,0.0):vec2(0.0,texelSize.y);vec2 uv1=currentUv-offset*QUALITY(0);vec2 uv2=currentUv+offset*QUALITY(0);float lumaEnd1=luminance(texture2D(inputBuffer,uv1).rgb);float lumaEnd2=luminance(texture2D(inputBuffer,uv2).rgb);lumaEnd1-=lumaLocalAverage;lumaEnd2-=lumaLocalAverage;bool reached1=abs(lumaEnd1)>=gradientScaled;bool reached2=abs(lumaEnd2)>=gradientScaled;bool reachedBoth=reached1&&reached2;if(!reached1){uv1-=offset*QUALITY(1);}if(!reached2){uv2+=offset*QUALITY(1);}if(!reachedBoth){for(int i=2;i<SAMPLES;++i){if(!reached1){lumaEnd1=luminance(texture2D(inputBuffer,uv1).rgb);lumaEnd1=lumaEnd1-lumaLocalAverage;}if(!reached2){lumaEnd2=luminance(texture2D(inputBuffer,uv2).rgb);lumaEnd2=lumaEnd2-lumaLocalAverage;}reached1=abs(lumaEnd1)>=gradientScaled;reached2=abs(lumaEnd2)>=gradientScaled;reachedBoth=reached1&&reached2;if(!reached1){uv1-=offset*QUALITY(i);}if(!reached2){uv2+=offset*QUALITY(i);}if(reachedBoth){break;}}}float distance1=isHorizontal?(uv.x-uv1.x):(uv.y-uv1.y);float distance2=isHorizontal?(uv2.x-uv.x):(uv2.y-uv.y);bool isDirection1=distance1<distance2;float distanceFinal=min(distance1,distance2);float edgeThickness=(distance1+distance2);bool isLumaCenterSmaller=lumaCenter<lumaLocalAverage;bool correctVariation1=(lumaEnd1<0.0)!=isLumaCenterSmaller;bool correctVariation2=(lumaEnd2<0.0)!=isLumaCenterSmaller;bool correctVariation=isDirection1?correctVariation1:correctVariation2;float pixelOffset=-distanceFinal/edgeThickness+0.5;float finalOffset=correctVariation?pixelOffset:0.0;float lumaAverage=ONE_OVER_TWELVE*(2.0*(lumaDownUp+lumaLeftRight)+lumaLeftCorners+lumaRightCorners);float subPixelOffset1=clamp(abs(lumaAverage-lumaCenter)/lumaRange,0.0,1.0);float subPixelOffset2=(-2.0*subPixelOffset1+3.0)*subPixelOffset1*subPixelOffset1;float subPixelOffsetFinal=subPixelOffset2*subPixelOffset2*SUBPIXEL_QUALITY;finalOffset=max(finalOffset,subPixelOffsetFinal);vec2 finalUv=uv;if(isHorizontal){finalUv.y+=finalOffset*stepLength;}else{finalUv.x+=finalOffset*stepLength;}return texture2D(inputBuffer,finalUv);}void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){outputColor=fxaa(inputColor,uv);}`,T=class extends C{constructor({blendFunction:a=z.SRC}={}){super("FXAAEffect",S,{vertexShader:"varying vec2 vUvDown;varying vec2 vUvUp;varying vec2 vUvLeft;varying vec2 vUvRight;varying vec2 vUvDownLeft;varying vec2 vUvUpRight;varying vec2 vUvUpLeft;varying vec2 vUvDownRight;void mainSupport(const in vec2 uv){vUvDown=uv+vec2(0.0,-1.0)*texelSize;vUvUp=uv+vec2(0.0,1.0)*texelSize;vUvRight=uv+vec2(1.0,0.0)*texelSize;vUvLeft=uv+vec2(-1.0,0.0)*texelSize;vUvDownLeft=uv+vec2(-1.0,-1.0)*texelSize;vUvUpRight=uv+vec2(1.0,1.0)*texelSize;vUvUpLeft=uv+vec2(-1.0,1.0)*texelSize;vUvDownRight=uv+vec2(1.0,-1.0)*texelSize;}",blendFunction:a,defines:new Map([["EDGE_THRESHOLD_MIN","0.0312"],["EDGE_THRESHOLD_MAX","0.125"],["SUBPIXEL_QUALITY","0.75"],["SAMPLES","12"]])})}get minEdgeThreshold(){return Number(this.defines.get("EDGE_THRESHOLD_MIN"))}set minEdgeThreshold(a){this.defines.set("EDGE_THRESHOLD_MIN",a.toFixed(12)),this.setChanged()}get maxEdgeThreshold(){return Number(this.defines.get("EDGE_THRESHOLD_MAX"))}set maxEdgeThreshold(a){this.defines.set("EDGE_THRESHOLD_MAX",a.toFixed(12)),this.setChanged()}get subpixelQuality(){return Number(this.defines.get("SUBPIXEL_QUALITY"))}set subpixelQuality(a){this.defines.set("SUBPIXEL_QUALITY",a.toFixed(12)),this.setChanged()}get samples(){return Number(this.defines.get("SAMPLES"))}set samples(a){this.defines.set("SAMPLES",a.toFixed(0)),this.setChanged()}};e.U7;e.Zg;var U=class extends g{constructor(a,b,c=null){super("RenderPass",a,b),this.needsSwap=!1,this.needsDepthBlit=!0,this.clearPass=new n,this.overrideMaterialManager=null===c?null:new v(c),this.ignoreBackground=!1,this.skipShadowMapUpdate=!1,this.selection=null}set mainScene(a){this.scene=a}set mainCamera(a){this.camera=a}get renderToScreen(){return super.renderToScreen}set renderToScreen(a){super.renderToScreen=a,this.clearPass.renderToScreen=a}get overrideMaterial(){let a=this.overrideMaterialManager;return null!==a?a.material:null}set overrideMaterial(a){let b=this.overrideMaterialManager;null!==a?null!==b?b.setMaterial(a):this.overrideMaterialManager=new v(a):null!==b&&(b.dispose(),this.overrideMaterialManager=null)}getOverrideMaterial(){return this.overrideMaterial}setOverrideMaterial(a){this.overrideMaterial=a}get clear(){return this.clearPass.enabled}set clear(a){this.clearPass.enabled=a}getSelection(){return this.selection}setSelection(a){this.selection=a}isBackgroundDisabled(){return this.ignoreBackground}setBackgroundDisabled(a){this.ignoreBackground=a}isShadowMapDisabled(){return this.skipShadowMapUpdate}setShadowMapDisabled(a){this.skipShadowMapUpdate=a}getClearPass(){return this.clearPass}render(a,b,c,d,e){let f=this.scene,g=this.camera,h=this.selection,i=g.layers.mask,j=f.background,k=a.shadowMap.autoUpdate,l=this.renderToScreen?null:b;null!==h&&g.layers.set(h.getLayer()),this.skipShadowMapUpdate&&(a.shadowMap.autoUpdate=!1),(this.ignoreBackground||null!==this.clearPass.overrideClearColor)&&(f.background=null),this.clearPass.enabled&&this.clearPass.render(a,b),a.setRenderTarget(l),null!==this.overrideMaterialManager?this.overrideMaterialManager.render(a,f,g):a.render(f,g),g.layers.mask=i,f.background=j,a.shadowMap.autoUpdate=k}},V=new e.Es,W=(e.HY,{DEFAULT:0,KEEP_MAX_DEPTH:1,DISCARD_MAX_DEPTH:2});e.Zg,e.Zg;var X=`#include <common>
#include <packing>
#ifdef GL_FRAGMENT_PRECISION_HIGH
uniform highp sampler2D depthBuffer0;uniform highp sampler2D depthBuffer1;
#else
uniform mediump sampler2D depthBuffer0;uniform mediump sampler2D depthBuffer1;
#endif
uniform sampler2D inputBuffer;uniform vec2 cameraNearFar;float getViewZ(const in float depth){
#ifdef PERSPECTIVE_CAMERA
return perspectiveDepthToViewZ(depth,cameraNearFar.x,cameraNearFar.y);
#else
return orthographicDepthToViewZ(depth,cameraNearFar.x,cameraNearFar.y);
#endif
}varying vec2 vUv;void main(){vec2 depth;
#if DEPTH_PACKING_0 == 3201
depth.x=unpackRGBAToDepth(texture2D(depthBuffer0,vUv));
#else
depth.x=texture2D(depthBuffer0,vUv).r;
#endif
#if DEPTH_PACKING_1 == 3201
depth.y=unpackRGBAToDepth(texture2D(depthBuffer1,vUv));
#else
depth.y=texture2D(depthBuffer1,vUv).r;
#endif
#if defined(USE_LOGARITHMIC_DEPTH_BUFFER) || defined(LOG_DEPTH)
float a=cameraNearFar.y/(cameraNearFar.y-cameraNearFar.x);float b=cameraNearFar.y*cameraNearFar.x/(cameraNearFar.x-cameraNearFar.y);float c=log2(cameraNearFar.y+1.0);float d=pow(2.0,depth.x*c)-1.0;depth.x=a+b/d;d=pow(2.0,depth.y*c)-1.0;depth.y=a+b/d;
#elif defined(USE_REVERSED_DEPTH_BUFFER)
depth.x=1.0-depth.x;depth.y=1.0-depth.y;
#endif
bool isMaxDepth=(depth.x==1.0);
#ifdef PERSPECTIVE_CAMERA
depth.x=viewZToOrthographicDepth(getViewZ(depth.x),cameraNearFar.x,cameraNearFar.y);depth.y=viewZToOrthographicDepth(getViewZ(depth.y),cameraNearFar.x,cameraNearFar.y);
#endif
#if DEPTH_TEST_STRATEGY == 0
bool keep=depthTest(depth.x,depth.y);
#elif DEPTH_TEST_STRATEGY == 1
bool keep=isMaxDepth||depthTest(depth.x,depth.y);
#else
bool keep=!isMaxDepth&&depthTest(depth.x,depth.y);
#endif
if(keep){gl_FragColor=texture2D(inputBuffer,vUv);}else{discard;}}`,Y=class extends e.Zg{constructor(){super({name:"DepthMaskMaterial",defines:{DEPTH_EPSILON:"0.0001",DEPTH_PACKING_0:"0",DEPTH_PACKING_1:"0",DEPTH_TEST_STRATEGY:W.KEEP_MAX_DEPTH},uniforms:{inputBuffer:new e.MY(null),depthBuffer0:new e.MY(null),depthBuffer1:new e.MY(null),cameraNearFar:new e.MY(new e.wq(1,1))},blending:e.A1,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:X,vertexShader:j}),this.depthMode=e.Ku}set depthBuffer0(a){this.uniforms.depthBuffer0.value=a}set depthPacking0(a){this.defines.DEPTH_PACKING_0=a.toFixed(0),this.needsUpdate=!0}setDepthBuffer0(a,b=e.Yx){this.depthBuffer0=a,this.depthPacking0=b}set depthBuffer1(a){this.uniforms.depthBuffer1.value=a}set depthPacking1(a){this.defines.DEPTH_PACKING_1=a.toFixed(0),this.needsUpdate=!0}setDepthBuffer1(a,b=e.Yx){this.depthBuffer1=a,this.depthPacking1=b}get maxDepthStrategy(){return Number(this.defines.DEPTH_TEST_STRATEGY)}set maxDepthStrategy(a){this.defines.DEPTH_TEST_STRATEGY=a.toFixed(0),this.needsUpdate=!0}get keepFar(){return this.maxDepthStrategy}set keepFar(a){this.maxDepthStrategy=a?W.KEEP_MAX_DEPTH:W.DISCARD_MAX_DEPTH}getMaxDepthStrategy(){return this.maxDepthStrategy}setMaxDepthStrategy(a){this.maxDepthStrategy=a}get epsilon(){return Number(this.defines.DEPTH_EPSILON)}set epsilon(a){this.defines.DEPTH_EPSILON=a.toFixed(16),this.needsUpdate=!0}getEpsilon(){return this.epsilon}setEpsilon(a){this.epsilon=a}get depthMode(){return Number(this.defines.DEPTH_MODE)}set depthMode(a){let b;switch(a){case e.G3:b="false";break;case e.Io:b="true";break;case e.u4:b="abs(d1 - d0) <= DEPTH_EPSILON";break;case e.tt:b="abs(d1 - d0) > DEPTH_EPSILON";break;case e.Ku:b="d0 > d1";break;case e.WO:b="d0 >= d1";break;case e.mT:b="d0 <= d1";break;case e.fu:default:b="d0 < d1"}this.defines.DEPTH_MODE=a.toFixed(0),this.defines["depthTest(d0, d1)"]=b,this.needsUpdate=!0}getDepthMode(){return this.depthMode}setDepthMode(a){this.depthMode=a}adoptCameraSettings(a){this.copyCameraSettings(a)}copyCameraSettings(a){a&&(this.uniforms.cameraNearFar.value.set(a.near,a.far),a instanceof e.zm?this.defines.PERSPECTIVE_CAMERA="1":delete this.defines.PERSPECTIVE_CAMERA,this.needsUpdate=!0)}};e.Zg;e.Zg;e.Zg;e.Zg;e.Zg,e.cD,e.cD,e.cD;e.Zg;var Z=`#include <packing>
varying vec2 vUv;
#ifdef NORMAL_DEPTH
#ifdef GL_FRAGMENT_PRECISION_HIGH
uniform highp sampler2D normalDepthBuffer;
#else
uniform mediump sampler2D normalDepthBuffer;
#endif
float readDepth(const in vec2 uv){return texture2D(normalDepthBuffer,uv).a;}
#else
#if INPUT_DEPTH_PACKING == 3201
uniform lowp sampler2D depthBuffer;
#elif defined(GL_FRAGMENT_PRECISION_HIGH)
uniform highp sampler2D depthBuffer;
#else
uniform mediump sampler2D depthBuffer;
#endif
float readDepth(const in vec2 uv){
#if INPUT_DEPTH_PACKING == 3201
return unpackRGBAToDepth(texture2D(depthBuffer,uv));
#else
return texture2D(depthBuffer,uv).r;
#endif
}
#endif
void main(){
#if INPUT_DEPTH_PACKING == OUTPUT_DEPTH_PACKING
gl_FragColor=texture2D(depthBuffer,vUv);
#else
float depth=readDepth(vUv);
#if OUTPUT_DEPTH_PACKING == 3201
gl_FragColor=(depth==1.0)?vec4(1.0):packDepthToRGBA(depth);
#else
gl_FragColor=vec4(vec3(depth),1.0);
#endif
#endif
}`,$=`varying vec2 vUv;
#if DEPTH_COPY_MODE == 1
uniform vec2 texelPosition;
#endif
void main(){
#if DEPTH_COPY_MODE == 1
vUv=texelPosition;
#else
vUv=position.xy*0.5+0.5;
#endif
gl_Position=vec4(position.xy,1.0,1.0);}`,_=class extends e.Zg{constructor(){super({name:"DepthCopyMaterial",defines:{INPUT_DEPTH_PACKING:"0",OUTPUT_DEPTH_PACKING:"0",DEPTH_COPY_MODE:"0"},uniforms:{depthBuffer:new e.MY(null),texelPosition:new e.MY(new e.wq)},blending:e.A1,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:Z,vertexShader:$}),this.depthCopyMode=0}get depthBuffer(){return this.uniforms.depthBuffer.value}set depthBuffer(a){this.uniforms.depthBuffer.value=a}set inputDepthPacking(a){this.defines.INPUT_DEPTH_PACKING=a.toFixed(0),this.needsUpdate=!0}get outputDepthPacking(){return Number(this.defines.OUTPUT_DEPTH_PACKING)}set outputDepthPacking(a){this.defines.OUTPUT_DEPTH_PACKING=a.toFixed(0),this.needsUpdate=!0}setDepthBuffer(a,b=e.Yx){this.depthBuffer=a,this.inputDepthPacking=b}getInputDepthPacking(){return Number(this.defines.INPUT_DEPTH_PACKING)}setInputDepthPacking(a){this.defines.INPUT_DEPTH_PACKING=a.toFixed(0),this.needsUpdate=!0}getOutputDepthPacking(){return Number(this.defines.OUTPUT_DEPTH_PACKING)}setOutputDepthPacking(a){this.defines.OUTPUT_DEPTH_PACKING=a.toFixed(0),this.needsUpdate=!0}get texelPosition(){return this.uniforms.texelPosition.value}getTexelPosition(){return this.uniforms.texelPosition.value}setTexelPosition(a){this.uniforms.texelPosition.value=a}get mode(){return this.depthCopyMode}set mode(a){this.depthCopyMode=a,this.defines.DEPTH_COPY_MODE=a.toFixed(0),this.needsUpdate=!0}getMode(){return this.mode}setMode(a){this.mode=a}},aa=`#include <common>
#include <packing>
#include <dithering_pars_fragment>
#define packFloatToRGBA(v) packDepthToRGBA(v)
#define unpackRGBAToFloat(v) unpackRGBAToDepth(v)
#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
#if DEPTH_PACKING == 3201
uniform lowp sampler2D depthBuffer;
#elif defined(GL_FRAGMENT_PRECISION_HIGH)
uniform highp sampler2D depthBuffer;
#else
uniform mediump sampler2D depthBuffer;
#endif
uniform vec2 resolution;uniform vec2 texelSize;uniform float cameraNear;uniform float cameraFar;uniform float aspect;uniform float time;varying vec2 vUv;vec4 sRGBToLinear(const in vec4 value){return vec4(mix(pow(value.rgb*0.9478672986+vec3(0.0521327014),vec3(2.4)),value.rgb*0.0773993808,vec3(lessThanEqual(value.rgb,vec3(0.04045)))),value.a);}float readDepth(const in vec2 uv){
#if DEPTH_PACKING == 3201
float depth=unpackRGBAToDepth(texture2D(depthBuffer,uv));
#else
float depth=texture2D(depthBuffer,uv).r;
#endif
#if defined(USE_LOGARITHMIC_DEPTH_BUFFER) || defined(LOG_DEPTH)
float d=pow(2.0,depth*log2(cameraFar+1.0))-1.0;float a=cameraFar/(cameraFar-cameraNear);float b=cameraFar*cameraNear/(cameraNear-cameraFar);depth=a+b/d;
#elif defined(USE_REVERSED_DEPTH_BUFFER)
depth=1.0-depth;
#endif
return depth;}float getViewZ(const in float depth){
#ifdef PERSPECTIVE_CAMERA
return perspectiveDepthToViewZ(depth,cameraNear,cameraFar);
#else
return orthographicDepthToViewZ(depth,cameraNear,cameraFar);
#endif
}vec3 RGBToHCV(const in vec3 RGB){vec4 P=mix(vec4(RGB.bg,-1.0,2.0/3.0),vec4(RGB.gb,0.0,-1.0/3.0),step(RGB.b,RGB.g));vec4 Q=mix(vec4(P.xyw,RGB.r),vec4(RGB.r,P.yzx),step(P.x,RGB.r));float C=Q.x-min(Q.w,Q.y);float H=abs((Q.w-Q.y)/(6.0*C+EPSILON)+Q.z);return vec3(H,C,Q.x);}vec3 RGBToHSL(const in vec3 RGB){vec3 HCV=RGBToHCV(RGB);float L=HCV.z-HCV.y*0.5;float S=HCV.y/(1.0-abs(L*2.0-1.0)+EPSILON);return vec3(HCV.x,S,L);}vec3 HueToRGB(const in float H){float R=abs(H*6.0-3.0)-1.0;float G=2.0-abs(H*6.0-2.0);float B=2.0-abs(H*6.0-4.0);return clamp(vec3(R,G,B),0.0,1.0);}vec3 HSLToRGB(const in vec3 HSL){vec3 RGB=HueToRGB(HSL.x);float C=(1.0-abs(2.0*HSL.z-1.0))*HSL.y;return(RGB-0.5)*C+HSL.z;}FRAGMENT_HEAD void main(){FRAGMENT_MAIN_UV vec4 color0=texture2D(inputBuffer,UV);vec4 color1=vec4(0.0);FRAGMENT_MAIN_IMAGE color0.a=clamp(color0.a,0.0,1.0);gl_FragColor=color0;
#ifdef ENCODE_OUTPUT
#include <colorspace_fragment>
#endif
#include <dithering_fragment>
}`,ab=class extends e.Zg{constructor(a,b,c,d,f=!1){super({name:"EffectMaterial",defines:{THREE_REVISION:e.Tu.replace(/\D+/g,""),DEPTH_PACKING:"0",ENCODE_OUTPUT:"1"},uniforms:{inputBuffer:new e.MY(null),depthBuffer:new e.MY(null),resolution:new e.MY(new e.wq),texelSize:new e.MY(new e.wq),cameraNear:new e.MY(.3),cameraFar:new e.MY(1e3),aspect:new e.MY(1),time:new e.MY(0)},blending:e.A1,toneMapped:!1,depthWrite:!1,depthTest:!1,dithering:f}),a&&this.setShaderParts(a),b&&this.setDefines(b),c&&this.setUniforms(c),this.copyCameraSettings(d)}set inputBuffer(a){this.uniforms.inputBuffer.value=a}setInputBuffer(a){this.uniforms.inputBuffer.value=a}get depthBuffer(){return this.uniforms.depthBuffer.value}set depthBuffer(a){this.uniforms.depthBuffer.value=a}get depthPacking(){return Number(this.defines.DEPTH_PACKING)}set depthPacking(a){this.defines.DEPTH_PACKING=a.toFixed(0),this.needsUpdate=!0}setDepthBuffer(a,b=e.Yx){this.depthBuffer=a,this.depthPacking=b}setShaderData(a){this.setShaderParts(a.shaderParts),this.setDefines(a.defines),this.setUniforms(a.uniforms),this.setExtensions(a.extensions)}setShaderParts(a){return this.fragmentShader=aa.replace(s.FRAGMENT_HEAD,a.get(s.FRAGMENT_HEAD)||"").replace(s.FRAGMENT_MAIN_UV,a.get(s.FRAGMENT_MAIN_UV)||"").replace(s.FRAGMENT_MAIN_IMAGE,a.get(s.FRAGMENT_MAIN_IMAGE)||""),this.vertexShader="uniform vec2 resolution;uniform vec2 texelSize;uniform float cameraNear;uniform float cameraFar;uniform float aspect;uniform float time;varying vec2 vUv;VERTEX_HEAD void main(){vUv=position.xy*0.5+0.5;VERTEX_MAIN_SUPPORT gl_Position=vec4(position.xy,1.0,1.0);}".replace(s.VERTEX_HEAD,a.get(s.VERTEX_HEAD)||"").replace(s.VERTEX_MAIN_SUPPORT,a.get(s.VERTEX_MAIN_SUPPORT)||""),this.needsUpdate=!0,this}setDefines(a){for(let b of a.entries())this.defines[b[0]]=b[1];return this.needsUpdate=!0,this}setUniforms(a){for(let b of a.entries())this.uniforms[b[0]]=b[1];return this}setExtensions(a){for(let b of(this.extensions={},a))this.extensions[b]=!0;return this}get encodeOutput(){return void 0!==this.defines.ENCODE_OUTPUT}set encodeOutput(a){this.encodeOutput!==a&&(a?this.defines.ENCODE_OUTPUT="1":delete this.defines.ENCODE_OUTPUT,this.needsUpdate=!0)}isOutputEncodingEnabled(a){return this.encodeOutput}setOutputEncodingEnabled(a){this.encodeOutput=a}get time(){return this.uniforms.time.value}set time(a){this.uniforms.time.value=a}setDeltaTime(a){this.uniforms.time.value+=a}adoptCameraSettings(a){this.copyCameraSettings(a)}copyCameraSettings(a){a&&(this.uniforms.cameraNear.value=a.near,this.uniforms.cameraFar.value=a.far,a instanceof e.zm?this.defines.PERSPECTIVE_CAMERA="1":delete this.defines.PERSPECTIVE_CAMERA,this.needsUpdate=!0)}setSize(a,b){let c=this.uniforms;c.resolution.value.set(a,b),c.texelSize.value.set(1/a,1/b),c.aspect.value=a/b}static get Section(){return s}};e.Zg;var ac=class extends g{constructor({depthPacking:a=e.Wq}={}){super("DepthCopyPass");let b=new _;b.outputDepthPacking=a,this.fullscreenMaterial=b,this.needsDepthTexture=!0,this.needsSwap=!1,this.renderTarget=new e.qL(1,1,{type:a===e.Wq?e.Zi:e.h5,minFilter:e.r8,magFilter:e.r8,depthBuffer:!1}),this.renderTarget.texture.name="DepthCopyPass.Target"}get texture(){return this.renderTarget.texture}getTexture(){return this.renderTarget.texture}get depthPacking(){return this.fullscreenMaterial.outputDepthPacking}getDepthPacking(){return this.fullscreenMaterial.outputDepthPacking}setDepthTexture(a,b=e.Yx){this.fullscreenMaterial.depthBuffer=a,this.fullscreenMaterial.inputDepthPacking=b}render(a,b,c,d,e){a.setRenderTarget(this.renderToScreen?null:this.renderTarget),a.render(this.scene,this.camera)}setSize(a,b){this.renderTarget.setSize(a,b)}};function ad(a,b,c){for(let d of b){let b="$1"+a+d.charAt(0).toUpperCase()+d.slice(1),e=RegExp("([^\\.])(\\b"+d+"\\b)","g");for(let a of c.entries())null!==a[1]&&c.set(a[0],a[1].replace(e,b))}}e.Tu.replace(/\D+/g,"");var ae=class extends g{constructor(a,...b){super("EffectPass"),this.fullscreenMaterial=new ab(null,null,null,a),this.listener=a=>this.handleEvent(a),this.effects=[],this.setEffects(b),this.skipRendering=!1,this.minTime=1,this.maxTime=1/0,this.timeScale=1}set mainScene(a){for(let b of this.effects)b.mainScene=a}set mainCamera(a){for(let b of(this.fullscreenMaterial.copyCameraSettings(a),this.effects))b.mainCamera=a}get encodeOutput(){return this.fullscreenMaterial.encodeOutput}set encodeOutput(a){this.fullscreenMaterial.encodeOutput=a}get dithering(){return this.fullscreenMaterial.dithering}set dithering(a){let b=this.fullscreenMaterial;b.dithering=a,b.needsUpdate=!0}setEffects(a){for(let a of this.effects)a.removeEventListener("change",this.listener);for(let b of(this.effects=a.sort((a,b)=>b.attributes-a.attributes),this.effects))b.addEventListener("change",this.listener)}updateMaterial(){let a=new t,b=0;for(let c of this.effects)if(c.blendMode.blendFunction===z.DST)a.attributes|=c.getAttributes()&r.DEPTH;else if((a.attributes&c.getAttributes()&r.CONVOLUTION)!=0)throw Error(`Convolution effects cannot be merged (${c.name})`);else!function(a,b,c){let d=b.getFragmentShader(),f=b.getVertexShader(),g=void 0!==d&&/mainImage/.test(d),h=void 0!==d&&/mainUv/.test(d);if(c.attributes|=b.getAttributes(),void 0===d)throw Error(`Missing fragment shader (${b.name})`);if(h&&(c.attributes&r.CONVOLUTION)!=0)throw Error(`Effects that transform UVs are incompatible with convolution effects (${b.name})`);if(g||h){let i=/\w+\s+(\w+)\([\w\s,]*\)\s*{/g,j=c.shaderParts,k=j.get(s.FRAGMENT_HEAD)||"",l=j.get(s.FRAGMENT_MAIN_UV)||"",m=j.get(s.FRAGMENT_MAIN_IMAGE)||"",n=j.get(s.VERTEX_HEAD)||"",o=j.get(s.VERTEX_MAIN_SUPPORT)||"",p=new Set,q=new Set;if(h&&(l+=`	${a}MainUv(UV);
`,c.uvTransformation=!0),null!==f&&/mainSupport/.test(f)){let b=/mainSupport *\([\w\s]*?uv\s*?\)/.test(f);for(let d of(o+=`	${a}MainSupport(`,o+=b?"vUv);\n":");\n",f.matchAll(/(?:varying\s+\w+\s+([\S\s]*?);)/g)))for(let a of d[1].split(/\s*,\s*/))c.varyings.add(a),p.add(a),q.add(a);for(let a of f.matchAll(i))q.add(a[1])}for(let a of d.matchAll(i))q.add(a[1]);for(let a of b.defines.keys())q.add(a.replace(/\([\w\s,]*\)/g,""));for(let a of b.uniforms.keys())q.add(a);q.delete("while"),q.delete("for"),q.delete("if"),b.uniforms.forEach((b,d)=>c.uniforms.set(a+d.charAt(0).toUpperCase()+d.slice(1),b)),b.defines.forEach((b,d)=>c.defines.set(a+d.charAt(0).toUpperCase()+d.slice(1),b));let t=new Map([["fragment",d],["vertex",f]]);ad(a,q,c.defines),ad(a,q,t),d=t.get("fragment"),f=t.get("vertex");let u=b.blendMode;if(c.blendModes.set(u.blendFunction,u),g){null!==b.inputColorSpace&&b.inputColorSpace!==c.colorSpace&&(m+=b.inputColorSpace===e.nj?"color0 = sRGBTransferOETF(color0);\n	":"color0 = sRGBToLinear(color0);\n	"),b.outputColorSpace!==e.Ik?c.colorSpace=b.outputColorSpace:null!==b.inputColorSpace&&(c.colorSpace=b.inputColorSpace),m+=`${a}MainImage(color0, UV, `,(c.attributes&r.DEPTH)!=0&&/MainImage *\([\w\s,]*?depth[\w\s,]*?\)/.test(d)&&(m+="depth, ",c.readDepth=!0),m+="color1);\n	";let f=a+"BlendOpacity";c.uniforms.set(f,u.opacity),m+=`color0 = blend${u.blendFunction}(color0, color1, ${f});

	`,k+=`uniform float ${f};

`}if(k+=d+"\n",null!==f&&(n+=f+"\n"),j.set(s.FRAGMENT_HEAD,k),j.set(s.FRAGMENT_MAIN_UV,l),j.set(s.FRAGMENT_MAIN_IMAGE,m),j.set(s.VERTEX_HEAD,n),j.set(s.VERTEX_MAIN_SUPPORT,o),null!==b.extensions)for(let a of b.extensions)c.extensions.add(a)}else throw Error(`Could not find mainImage or mainUv function (${b.name})`)}("e"+b++,c,a);let c=a.shaderParts.get(s.FRAGMENT_HEAD),d=a.shaderParts.get(s.FRAGMENT_MAIN_IMAGE),f=a.shaderParts.get(s.FRAGMENT_MAIN_UV),g=/\bblend\b/g;for(let b of a.blendModes.values())c+=b.getShaderCode().replace(g,`blend${b.blendFunction}`)+"\n";for(let[b,g]of((a.attributes&r.DEPTH)!=0?(a.readDepth&&(d="float depth = readDepth(UV);\n\n	"+d),this.needsDepthTexture=null===this.getDepthTexture()):this.needsDepthTexture=!1,a.colorSpace===e.nj&&(d+="color0 = sRGBToLinear(color0);\n	"),a.uvTransformation?(f="vec2 transformedUv = vUv;\n"+f,a.defines.set("UV","transformedUv")):a.defines.set("UV","vUv"),a.shaderParts.set(s.FRAGMENT_HEAD,c),a.shaderParts.set(s.FRAGMENT_MAIN_IMAGE,d),a.shaderParts.set(s.FRAGMENT_MAIN_UV,f),a.shaderParts))null!==g&&a.shaderParts.set(b,g.trim().replace(/^#/,"\n#"));this.skipRendering=0===b,this.needsSwap=!this.skipRendering,this.fullscreenMaterial.setShaderData(a)}recompile(){this.updateMaterial()}getDepthTexture(){return this.fullscreenMaterial.depthBuffer}setDepthTexture(a,b=e.Yx){for(let c of(this.fullscreenMaterial.depthBuffer=a,this.fullscreenMaterial.depthPacking=b,this.effects))c.setDepthTexture(a,b)}render(a,b,c,d,e){for(let c of this.effects)c.update(a,b,d);if(!this.skipRendering||this.renderToScreen){let e=this.fullscreenMaterial;e.inputBuffer=b.texture,e.time+=d*this.timeScale,a.setRenderTarget(this.renderToScreen?null:c),a.render(this.scene,this.camera)}}setSize(a,b){for(let c of(this.fullscreenMaterial.setSize(a,b),this.effects))c.setSize(a,b)}initialize(a,b,c){for(let d of(this.renderer=a,this.effects))d.initialize(a,b,c);this.updateMaterial(),void 0!==c&&c!==e.Zi&&(this.fullscreenMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1")}dispose(){for(let a of(super.dispose(),this.effects))a.removeEventListener("change",this.listener),a.dispose()}handleEvent(a){"change"===a.type&&this.recompile()}};function af(a,b,c,d){var e;return(e=a+(b-a)*.75)+(c+(d-c)*.75-e)*.875}af(0,0,0,0),af(0,0,0,1),af(0,0,1,0),af(0,0,1,1),af(0,1,0,0),af(0,1,0,1),af(0,1,1,0),af(0,1,1,1),af(1,0,0,0),af(1,0,0,1),af(1,0,1,0),af(1,0,1,1),af(1,1,0,0),af(1,1,0,1),af(1,1,1,0),af(1,1,1,1),a.s(["$",0,w,"B",0,Q,"K",0,U,"X",0,n,"_",0,ac,"c",0,T,"d",0,z,"e",0,r,"f",0,W,"g",0,q,"h",0,y,"i",0,R,"u",0,g,"x",0,Y,"y",0,C,"z",0,ae])},920295,a=>{var b=a.i(190072),c=a.i(408560),d=a.i(328680),e=a.i(604390),f=a.i(3163),g=a.i(578226),h=a.i(252756),i=a.i(314394),j=a.i(104857),k=a.i(434762),l=a.i(835726);let m={own:1.1,plain:.85},n={own:4.2,plain:3.6},o=new b.cE,p="float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );",q="	void getSpotLightInfo(",r="vec3 lVector = spotLight.position - geometryPosition;",s="if ( spotAttenuation > 0.0 ) {",t="spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;\n		#endif\n		RE_Direct(";!function(){let a=c.Y.lights_pars_begin;if(a.includes("lcLowBeam"))return;if(!a.includes(p)||!a.includes(q))return console.warn("[light] three's spot-light chunk has moved: headlights keep the round cone");let b=`${k.I}
	// the point's angles off the beam's axis, right and up (view space; tangents in degrees)
	float lcSpotBeam( const in vec3 toLight, const in vec3 axisBack ) {
		vec3 fwd = - axisBack;
		vec3 ray = - toLight;
		vec3 right = normalize( cross( fwd, viewMatrix[ 1 ].xyz ) );
		vec3 up = cross( right, fwd );
		float z = max( dot( ray, fwd ), 1e-3 );
		return lcLowBeam( dot( ray, right ) / z * 57.29578, dot( ray, up ) / z * 57.29578 );
	}
`,d="spotAttenuation *= lcSpotBeam( light.direction, spotLight.direction );";if(!(0,l.h)("spot")||!a.includes(s))return c.Y.lights_pars_begin=a.replace(q,`${b}${q}`).replace(p,`${p}
		${d}`);let e=a.replace(q,`${b}${q}`);e.includes(r)&&(e=e.replace(r,`if ( dot( spotLight.color, spotLight.color ) <= 0.0 ) {
			light.direction = vec3( 0.0, 1.0, 0.0 );
			light.color = vec3( 0.0 );
			light.visible = false;
			return;
		}
		${r}`)),c.Y.lights_pars_begin=e.replace(s,`if ( spotAttenuation > 0.0 && dot( spotLight.color, spotLight.color ) > 0.0 && ( spotLight.distance <= 0.0 || length( lVector ) < spotLight.distance ) ) {
			${d}`),c.Y.lights_fragment_begin.includes(t)&&(c.Y.lights_fragment_begin=c.Y.lights_fragment_begin.replace(t,t.replace("RE_Direct(","if ( directLight.visible ) RE_Direct(")))}();let u=a=>a.flatMap(([a,b,c,d])=>a>.01?[{x:a,y:b,z:c,size:d},{x:-a,y:b,z:c,size:d}]:[{x:0,y:b,z:c,size:d}]),v={halfWidthM:.64,heightM:.42,frontZM:2.25,rearZM:-2.1,rearHalfWidthM:.64,rearHeightM:.62,color:0xf4f9ff,intensity:370,distanceM:280,angleRad:.6,penumbra:.6,aimSpreadM:3.8,flareSizeM:.32,rearFlareSizeM:.2},w={f1:{frontLamps:!1,halfWidthM:.16,heightM:.6,frontZM:2.25,rearZM:-2.31,rearHalfWidthM:0,rearHeightM:.31,color:0xf4f8ff,intensity:175,distanceM:175,angleRad:.54,penumbra:.62,aimSpreadM:2.8,flareSizeM:.2,rearFlareSizeM:.18},gt3:{halfWidthM:.72,heightM:.52,frontZM:2.08,rearZM:-2.18,rearHalfWidthM:.6,rearHeightM:.72,color:0xf8fbff,intensity:340,distanceM:260,angleRad:.58,penumbra:.62,aimSpreadM:3.6,flareSizeM:.32,rearFlareSizeM:.22},hypercar:v,proto:v,stock:{halfWidthM:.66,heightM:.62,frontZM:2.22,rearZM:-2.3,rearHalfWidthM:.7,rearHeightM:.8,color:0xfff4dc,intensity:300,distanceM:240,angleRad:.58,penumbra:.64,aimSpreadM:3.4,flareSizeM:.3,rearFlareSizeM:.22},classic:{halfWidthM:.58,heightM:.54,frontZM:1.98,rearZM:-1.96,rearHalfWidthM:.54,rearHeightM:.58,color:0xffe4b0,intensity:280,distanceM:225,angleRad:.58,penumbra:.64,aimSpreadM:3.2,flareSizeM:.28,rearFlareSizeM:.2},road:{halfWidthM:.54,heightM:.62,frontZM:1.7,rearZM:-2.28,rearHalfWidthM:.6,rearHeightM:.74,color:0xfff0d4,intensity:270,distanceM:220,angleRad:.58,penumbra:.66,aimSpreadM:3,flareSizeM:.28,rearFlareSizeM:.22},fs:{frontLamps:!1,halfWidthM:.14,heightM:.45,frontZM:1.45,rearZM:-1.4,rearHalfWidthM:0,rearHeightM:.35,color:0xf4f8ff,intensity:175,distanceM:175,angleRad:.54,penumbra:.62,aimSpreadM:2.8,flareSizeM:.14,rearFlareSizeM:.14}},x={ka100:{frontLamps:!1,halfWidthM:.16,heightM:.4,frontZM:.85,rearZM:-.88,rearHalfWidthM:0,rearHeightM:.3,flareSizeM:.12,rearFlareSizeM:.12},cat04:{rearZM:-.91,rearHalfWidthM:0,rearHeightM:.23,rearFlareSizeM:.12,measured:!0},lc26:{halfWidthM:.16,heightM:.6,frontZM:2.25,rearHalfWidthM:0,rearHeightM:.31,rearZM:-2.31,flareSizeM:.2,rearFlareSizeM:.18,measured:!0},lc25:{halfWidthM:.16,heightM:.58,frontZM:2.38,rearHalfWidthM:0,rearHeightM:.3,rearZM:-2.42,flareSizeM:.2,rearFlareSizeM:.18,measured:!0},"f1-2007":{rearHalfWidthM:0,rearHeightM:.42,rearZM:-1.92,flareSizeM:.2,rearFlareSizeM:.18,measured:!0},"amg-gt3":{halfWidthM:.74,heightM:.5,frontZM:1.98,rearHalfWidthM:.58,rearHeightM:.695,rearZM:-2.18,flareSizeM:.3,rearFlareSizeM:.19,rearLamps:u([[.52,.695,-2.2,.19],[.66,.695,-2.14,.18]]),measured:!0,lensIslands:[[.9481,.2062],[.0447,.9094],[.2159,.8186],[.1321,.1097],[.2519,.9122,.8],[.617,.8189,.8],[.7857,.7456,.45],[.97,.9092,.45],[.2095,.6918,.45],[.6757,.0183,.35],[.9616,.5852,.15],[.965,.1071,.15],[.3569,.9124,.15],[.4858,.9115,.15]]},"bmw-m4-gt3":{halfWidthM:.7,heightM:.5,frontZM:2.18,rearHalfWidthM:.59,rearHeightM:.77,rearZM:-2.35,flareSizeM:.3,rearFlareSizeM:.19,rearLamps:u([[.48,.77,-2.36,.18],[.66,.76,-2.32,.19]]),measured:!0,lensIslands:[[.0804,.7266],[.0417,.0986,.8],[.4176,.3503,.35]]},"mtr-496r":{halfWidthM:.58,heightM:.52,frontZM:2.12,rearHalfWidthM:.56,rearHeightM:.65,rearZM:-2.04,flareSizeM:.3,rearFlareSizeM:.18,rearLamps:u([[.561,.65,-2.04,.18],[.73,.65,-1.94,.18]]),measured:!0},"lc-gt3":{halfWidthM:.77,heightM:.52,frontZM:1.96,rearHalfWidthM:.8,rearHeightM:.56,rearZM:-1.91,flareSizeM:.16,rearFlareSizeM:.14,rearLamps:u([[.8,.56,-1.91,.14],[.45,.75,-1.93,.12],[0,.44,-1.94,.1]]),measured:!0},"zonda-c12r":{halfWidthM:.72,heightM:.46,frontZM:1.97,rearHalfWidthM:.69,rearHeightM:.45,rearZM:-2.2,flareSizeM:.26,rearFlareSizeM:.14,rearLamps:u([[.687,.486,-2.19,.14],[.687,.411,-2.21,.14]]),measured:!0},"ligier-jsp4":{halfWidthM:.73,heightM:.48,frontZM:1.7,rearHalfWidthM:.74,rearHeightM:.37,rearZM:-2.26,flareSizeM:.26,rearFlareSizeM:.14,rearLamps:u([[.741,.37,-2.26,.14],[.57,.358,-2.18,.1]]),measured:!0},"audi-r8-hit":{halfWidthM:.78,heightM:.53,frontZM:1.71,rearHalfWidthM:.6,rearHeightM:.68,rearZM:-1.99,flareSizeM:.26,rearFlareSizeM:.14,rearLamps:u([[.6,.677,-1.99,.14],[0,.568,-2.19,.08]]),measured:!0},"oreca-07":{halfWidthM:.69,heightM:.49,frontZM:2,rearHalfWidthM:.89,rearHeightM:.78,rearZM:-2.24,flareSizeM:.22,rearFlareSizeM:.14,rearLamps:u([[.89,.775,-2.24,.14],[.77,.15,-2.24,.1],[.65,.14,-2.23,.06]]),measured:!0},"vanwall-680":{halfWidthM:.78,heightM:.3,frontZM:2.15,rearHalfWidthM:.78,rearHeightM:.5,rearZM:-2.14,flareSizeM:.26,rearFlareSizeM:.14,rearLamps:u([[.78,.5,-2.14,.14],[.956,.93,-2.155,.1]]),measured:!0},"aston-vantage-gte":{halfWidthM:.73,heightM:.56,frontZM:1.96,rearHalfWidthM:.59,rearHeightM:.77,rearZM:-1.99,flareSizeM:.24,rearFlareSizeM:.14,rearLamps:u([[.59,.771,-1.99,.14],[0,.463,-2.23,.07]]),measured:!0},"ferrari-488-gte":{halfWidthM:.7,heightM:.56,frontZM:2.14,rearHalfWidthM:.78,rearHeightM:.78,rearZM:-1.8,flareSizeM:.26,rearFlareSizeM:.14,rearLamps:u([[.78,.777,-1.8,.14],[0,.556,-1.98,.08]]),measured:!0},"nissan-gtr-gt1":{halfWidthM:.69,heightM:.59,frontZM:1.75,rearHalfWidthM:.55,rearHeightM:.75,rearZM:-1.99,flareSizeM:.26,rearFlareSizeM:.14,measured:!0},"lc-lmdh":{halfWidthM:.65,heightM:.365,frontZM:2.61,rearHalfWidthM:.958,rearHeightM:.95,rearZM:-2.37,flareSizeM:.3,rearFlareSizeM:.16,rearLamps:u([[.958,.95,-2.37,.15],[.78,.4,-2.27,.17]]),measured:!0},liana:{halfWidthM:.56,heightM:.66,frontZM:1.54,rearHalfWidthM:.66,rearHeightM:.8,rearZM:-2.35,flareSizeM:.28,rearFlareSizeM:.22,measured:!0},"nissan-r33-jgtc":{halfWidthM:.35,heightM:.5,frontZM:2.45,rearHalfWidthM:.525,rearHeightM:.68,rearZM:-2.09,flareSizeM:.24,rearFlareSizeM:.17,rearLamps:u([[.44,.68,-2.09,.17],[.61,.68,-2.07,.17]]),measured:!0,lensMaterials:["lights_smooth_CH1_FFA96AFF"]},"nissan-r32-jtcc":{halfWidthM:.48,heightM:.56,frontZM:1.95,rearHalfWidthM:.545,rearHeightM:.7,rearZM:-2.43,flareSizeM:.26,rearFlareSizeM:.17,rearLamps:u([[.46,.7,-2.43,.17],[.63,.7,-2.42,.17]]),measured:!0},"bmw-m1-procar":{halfWidthM:.57,heightM:.4,frontZM:2.3,rearHalfWidthM:.58,rearHeightM:.66,rearZM:-1.99,flareSizeM:.24,rearFlareSizeM:.22,measured:!0},"vw-scirocco-gtx":{halfWidthM:.47,heightM:.58,frontZM:1.74,rearHalfWidthM:.54,rearHeightM:.7,rearZM:-2.21,flareSizeM:.26,rearFlareSizeM:.22,measured:!0},"chaparral-2d":{halfWidthM:.58,heightM:.5,frontZM:1.84,rearHalfWidthM:.52,rearHeightM:.5,rearZM:-1.88,flareSizeM:.26,rearFlareSizeM:.14,rearLamps:u([[.461,.498,-1.88,.14],[.585,.498,-1.88,.14]]),measured:!0,lensMaterials:["EXT_Headlight_Bulbs"]},"chaparral-2d-67":{halfWidthM:.58,heightM:.5,frontZM:1.99,rearHalfWidthM:.55,rearHeightM:.43,rearZM:-1.73,flareSizeM:.26,rearFlareSizeM:.14,rearLamps:u([[.547,.498,-1.73,.14],[.547,.364,-1.73,.14]]),measured:!0,lensMaterials:["EXT_Headlight_Bulbs"]},"bmw-m6-gt3":{halfWidthM:.64,heightM:.53,frontZM:2.15,rearHalfWidthM:.68,rearHeightM:.72,rearZM:-2.31,flareSizeM:.26,rearFlareSizeM:.18,measured:!0},"porsche-911-rsr":{halfWidthM:.7,heightM:.63,frontZM:1.63,rearHalfWidthM:.63,rearHeightM:.68,rearZM:-1.95,flareSizeM:.24,rearFlareSizeM:.14,rearLamps:u([[.629,.679,-1.951,.14],[.594,.66,-2.048,.12],[0,.747,-2.182,.08]]),measured:!0},"porsche-934-rsr":{halfWidthM:.63,heightM:.63,frontZM:2.03,rearHalfWidthM:.54,rearHeightM:.46,rearZM:-1.84,flareSizeM:.28,rearFlareSizeM:.16,rearLamps:u([[.48,.46,-1.84,.16],[.59,.46,-1.83,.16]]),measured:!0,lensMaterials:["LIGHTS_GLASS_FRONT"]},"copa-montana":{rearHalfWidthM:.64,rearHeightM:.71,rearZM:-2.19,rearFlareSizeM:.14,rearLamps:u([[.64,.71,-2.18,.14],[.64,.52,-2.19,.12]])}};function y(a){let b=w[(0,e.anyCarById)(a)?.classId??"gt3"]??w.gt3,c=x[a];return c?{...b,...c}:b}function z(a,b,c){return"on"===a||"off"!==a&&(b<6||c>.25)}function A(a){var b;return a.timeScale>0||"night"===a.timeOfDay||"dusk"===a.timeOfDay||"dawn"===a.timeOfDay||"light_rain"===(b=a).weather||"heavy_rain"===b.weather||"dynamic"===b.weather||"drying"===b.weather||(b.weatherNodes?.some(a=>(f.T[a.sky]?.rain??0)>0)??!1)}let B=null;function C(){if(B)return B;if("u"<typeof document)return null;let a=document.createElement("canvas");a.width=64,a.height=64;let c=a.getContext("2d");if(!c)return null;let d=c.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,"rgba(255, 255, 255, 1)"),d.addColorStop(.28,"rgba(255, 255, 255, 0.75)"),d.addColorStop(.6,"rgba(255, 255, 255, 0.18)"),d.addColorStop(1,"rgba(255, 255, 255, 0)"),c.fillStyle=d,c.fillRect(0,0,64,64);let e=new b.Nk(a);return e.colorSpace=b.nj,B=e,e}let D=/(?:head_?light|front_?light|lamp_?front|hl_glass|light_?front|farol|scheinwerfer)/i,E=/(?:tail_?light|rear_?light|brake_?light|stop_?light|lamp_?rear)/i,F=/(?:^|_)lights?(?:_?\d+)?$|interactive_lights/i,G=/(?:tail|brake|reverse|indicator|dash|wheel|steer|interior|clearled|glass|caliper|disc|drum|reflector)/i,H=/(?:head_?light|front_?light|reverse|indicator|amber|dash|wheel|steer|interior|clearled|glass|caliper|disc|drum|reflector)/i,I=/(?:head|tail|front|rear)?_?(?:light|lamp)s?_?(?:glass|lens|cover)|lens/i,J=/wind|screen|door|side_?glass|window|visor|mirror/i,K=new b.cE,L=new b.cE,M=new b.cE,N=new b.cE,O=new b.VQ,P=new b.nd,Q=new b.nd,R=new b.Es;function S(a){if(!a)return null;let b=Math.max(0,a[0]),c=Math.max(0,a[1]),d=Math.max(0,a[2]),e=Math.max(b,c,d);if(e<=1e-5)return null;let f=e>1?1/e:1;return R.setRGB(b*f,c*f,d*f).getHex()}function T(a,b,c){let d=b?.x??0,e=b?.y??0,f=b?.z??0,g=[];for(let b=0;b<a.length;b++){let h=a[b],[i,j,k]=h.position,l=h.flareSizeM&&h.flareSizeM>0?h.flareSizeM:c;if(h.mirrorX&&Math.abs(i)>.001){let a=Math.abs(i);g.push({x:a+d,y:j+e,z:k+f,size:l}),g.push({x:-a+d,y:j+e,z:k+f,size:l})}else g.push({x:i+d,y:j+e,z:k+f,size:l})}return g}function U(a,b,c,d){for(let e=0;e<d.length;e++){let f=d[e];if(f.nodes.length>0)for(let c=a;c&&c!==b;c=c.parent){if(!c.name)continue;let a=c.name.toLowerCase();for(let b=0;b<f.nodes.length;b++)if(f.nodes[b].toLowerCase()===a)return!0}if(f.materials.length>0)for(let a=0;a<c.length;a++){let b=(c[a]?.name??"").toLowerCase();if(b){for(let a=0;a<f.materials.length;a++)if(f.materials[a].toLowerCase()===b)return!0}}}return!1}let V=new WeakMap;a.s(["E",0,A,"L",0,.95,"N",0,function(a,b,c){let d=z("auto",b,c);return{player:"auto"===a?d:"on"===a,opponents:d}},"Q",0,class{group=new b.C9;spotCount;shaped=!1;spots=[];spotHost=null;hostsAll;spotIntensity;frontFlares=[];frontFlareBaseSizes=[];rearFlares=[];pooled;rearFlareBaseSizes=[];frontMat;rearMat;profile;frontBoosted=[];rearBoosted=[];frontCloneByOriginal=new Map;rearCloneByOriginal=new Map;replacedSlots=[];extFx=null;extFxFrontFromLights=!1;extFxRearFromLights=!1;scannedRoot=null;scannedChildren=[];enabled=!1;flashing=!1;hasFront;frontLevel=0;lensLevel=0;lensesLit=!1;rearGlow=!1;lowAims=[];highAims=[];braking=!1;rearActive=!1;constructor(a,c){this.group.name="CarHeadlights",this.profile={...y(a)};let d=this.profile;this.hasFront=!1!==d.frontLamps,this.spotCount=c?.lightsOnly||!this.hasFront?0:c?.spotCount??2;let e=c?.hostAllSpots?c.spotHost??null:null;if(this.hostsAll=null!==e,2===this.spotCount){this.spotIntensity=2.6*d.intensity;let a=a=>{let f=new b.Ou(d.color,0,d.distanceM,.95*d.angleRad,Math.max(d.penumbra,.72),.8);return f.castShadow=!1,f.position.set(a*d.halfWidthM,d.heightM+.52,d.frontZM),this.lowAims.push(new b.cE(a*(d.halfWidthM+d.aimSpreadM),.18,d.frontZM+90)),this.highAims.push(new b.cE(a*(d.halfWidthM+.6*d.aimSpreadM),d.heightM+.75,d.frontZM+150)),f.target.position.copy(this.lowAims[this.lowAims.length-1]),c?.shapeSpot?.(f),(e??this.group).add(f,f.target),f};this.spots.push(a(1),a(-1))}else if(1===this.spotCount){this.spotIntensity=1.85*d.intensity*2.6;let a={color:d.color,intensity:0,distance:d.distanceM,angle:Math.min(.46*Math.PI,1.18*d.angleRad*.95),penumbra:Math.max(d.penumbra,.72),decay:.8};this.shaped=!!c?.spotFactory;let f=c?.spotFactory?c.spotFactory(a):new b.Ou(a.color,a.intensity,a.distance,a.angle,a.penumbra,a.decay);this.shaped||(f.castShadow=!1,c?.shapeSpot?.(f)),f.position.set(0,d.heightM+.52,d.frontZM),this.lowAims.push(new b.cE(0,.18,d.frontZM+90)),this.highAims.push(new b.cE(0,d.heightM+.75,d.frontZM+150)),f.target.position.copy(this.lowAims[0]),this.spotHost=this.shaped||e?c?.spotHost??null:null,(this.spotHost??this.group).add(f,f.target),this.spots.push(f)}else this.spotIntensity=0;let f=C();this.frontMat=new b.xK({color:d.color,map:f,transparent:!0,opacity:.9,blending:b.tq,depthWrite:!1,fog:!1}),this.rearMat=new b.xK({color:0xff1e12,map:f,transparent:!0,opacity:.55,blending:b.tq,depthWrite:!1,fog:!1});let g=c?.pooledFlares===!0,h=a=>g?new b.t:new b.r$(a),i=d.measured?d.frontZM:d.frontZM+.04;for(let a of this.hasFront?[1,-1]:[]){let b=h(this.frontMat);b.position.set(a*d.halfWidthM,d.heightM,i),b.scale.setScalar(d.flareSizeM),b.visible=!1,this.frontFlares.push(b),this.frontFlareBaseSizes.push(d.flareSizeM),this.group.add(b)}let j=d.rearFlareSizeM??(d.rearHalfWidthM>.01?.22:.18);for(let a of d.rearLamps??(d.rearHalfWidthM>.01?[{x:d.rearHalfWidthM,y:d.rearHeightM,z:d.rearZM,size:j},{x:-d.rearHalfWidthM,y:d.rearHeightM,z:d.rearZM,size:j}]:[{x:0,y:d.rearHeightM,z:d.rearZM,size:j}])){let b=a.size??j,c=h(this.rearMat);c.position.set(a.x,a.y,a.z),c.scale.setScalar(b),c.visible=!1,this.rearFlares.push(c),this.rearFlareBaseSizes.push(b),this.group.add(c)}this.pooled=g?{front:this.frontFlares,rear:this.rearFlares,frontMat:this.frontMat,rearMat:this.rearMat}:null,c?.extFx&&this.applyExtFx(c.extFx,c.extFxBodyOffset)}applyExtFx(a,b){if(this.extFx=a,this.extFxFrontFromLights=!1,this.extFxRearFromLights=!1,!a)return;let c=a.lights;if(c&&c.length>0){let a=[],d=[];for(let b=0;b<c.length;b++){let e=c[b];"headlight"===e.kind?a.push(e):"brake"===e.kind&&d.push(e)}if(this.hasFront&&a.length>0){let c=T(a,b,this.profile.flareSizeM),d=a[0];this.applyFrontPlacements(c,{colorHex:S(d.color),rangeM:d.rangeM,spotDeg:d.spotDeg,spotSharpness:d.spotSharpness}),this.extFxFrontFromLights=!0}if(d.length>0){let a=T(d,b,this.profile.rearFlareSizeM??(this.profile.rearHalfWidthM>.01?.22:.18));this.applyRearPlacements(a,S(d[0].color)),this.extFxRearFromLights=!0}}a.emissives&&a.emissives.some(a=>"front"===a.role||"rear"===a.role||"brake"===a.role)&&(this.scannedChildren=[],this.scannedRoot&&this.scanMaterials())}applyFrontPlacements(a,c){if(!this.hasFront||0===a.length)return;let d=this.profile,e=0,f=0,g=0,h=0,i=null,j=null;for(let b=0;b<a.length;b++){let c=a[b];e+=c.y,f+=c.z,Math.abs(c.x)>.05&&(g+=Math.abs(c.x),h++),c.x>.01&&(!i||c.x>i.x)&&(i=c),c.x<-.01&&(!j||c.x<j.x)&&(j=c)}d.heightM=e/a.length,d.frontZM=f/a.length,h>0&&(d.halfWidthM=g/h),c?.colorHex!=null&&(d.color=c.colorHex),c?.rangeM&&c.rangeM>0&&(d.distanceM=b.rB.clamp(c.rangeM,40,500)),c?.spotDeg&&c.spotDeg>5&&(d.angleRad=b.rB.clamp(b.rB.degToRad(.5*c.spotDeg),.2,.45*Math.PI)),c?.spotSharpness!==void 0&&(d.penumbra=b.rB.clamp(1-c.spotSharpness,.3,.85)),a[0].size&&a[0].size>0&&(d.flareSizeM=a[0].size),d.measured=!0;let k=2===this.frontLevel;if(2===this.spots.length){let a=[[i?i.x:d.halfWidthM,i?i.y:d.heightM,i?i.z:d.frontZM,1],[j?j.x:-d.halfWidthM,j?j.y:d.heightM,j?j.z:d.frontZM,-1]];for(let b=0;b<2;b++){let[c,e,f,g]=a[b],h=this.spots[b];h.color.setHex(d.color),h.distance=d.distanceM*(k?1.6:1),h.angle=.95*d.angleRad,h.penumbra=Math.max(d.penumbra,.72),h.position.set(c,e+.52,f),this.lowAims[b].set(c+g*d.aimSpreadM,.18,f+90),this.highAims[b].set(c+.6*g*d.aimSpreadM,e+.75,f+150),h.target.position.copy(k?this.highAims[b]:this.lowAims[b])}}else if(1===this.spots.length){let a=this.spots[0];a.color.setHex(d.color),a.distance=d.distanceM*(k?1.6:1),a.angle=Math.min(.46*Math.PI,1.18*d.angleRad*.95),a.penumbra=Math.max(d.penumbra,.72),a.position.set(0,d.heightM+.52,d.frontZM),this.lowAims[0].set(0,.18,d.frontZM+90),this.highAims[0].set(0,d.heightM+.75,d.frontZM+150),a.target.position.copy(k?this.highAims[0]:this.lowAims[0])}this.frontMat.color.setHex(d.color).multiplyScalar(k?7:1);for(let a=0;a<this.frontFlares.length;a++)this.group.remove(this.frontFlares[a]);this.frontFlares.length=0,this.frontFlareBaseSizes.length=0;let l=k?2.4:1;for(let c=0;c<a.length;c++){let e=a[c],f=e.size&&e.size>0?e.size:d.flareSizeM,g=this.pooled?new b.t:new b.r$(this.frontMat);g.position.set(e.x,e.y,e.z),g.scale.setScalar(f*l),g.visible=this.frontLevel>0,this.frontFlares.push(g),this.frontFlareBaseSizes.push(f),this.group.add(g)}}applyRearPlacements(a,c){if(0===a.length)return;let d=this.profile,e=0,f=0,g=0,h=0;for(let b=0;b<a.length;b++)e+=a[b].y,f+=a[b].z,Math.abs(a[b].x)>.05&&(g+=Math.abs(a[b].x),h++);d.rearHeightM=e/a.length,d.rearZM=f/a.length,d.rearHalfWidthM=h>0?g/h:0,d.measured=!0,null!=c&&this.rearMat.color.setHex(c);for(let a=0;a<this.rearFlares.length;a++)this.group.remove(this.rearFlares[a]);this.rearFlares.length=0,this.rearFlareBaseSizes.length=0;let i=d.rearFlareSizeM??(d.rearHalfWidthM>.01?.22:.18),j=this.braking?1.32:1;for(let c=0;c<a.length;c++){let d=a[c],e=d.size&&d.size>0?d.size:i,f=this.pooled?new b.t:new b.r$(this.rearMat);f.position.set(d.x,d.y,d.z),f.scale.setScalar(e*j),f.visible=this.rearActive,this.rearFlares.push(f),this.rearFlareBaseSizes.push(e),this.group.add(f)}}get spotLights(){return this.spots}attach(a){if(V.set(this.group,this),a.add(this.group),this.pooled){let b=(0,g.l)(a);b&&(b.flares=this.pooled)}this.scannedRoot=a,this.scannedChildren=[]}prepareMaterials(){this.scanMaterials()}scanMaterials(){let a=this.scannedRoot;if(!a)return;let c=a.children;if(c.length===this.scannedChildren.length&&c.every((a,b)=>a===this.scannedChildren[b]))return;this.scannedChildren=c.slice(),a.updateMatrixWorld(!0),P.copy(a.matrixWorld).invert();let d=this.profile.heightM-.16,e=this.profile.heightM+.16,f=this.profile.rearHeightM-.16,g=this.profile.rearHeightM+.16,k=-1/0,l=1/0,m=this.extFx?.emissives,n=!this.extFxFrontFromLights&&this.hasFront&&m?m.filter(a=>"front"===a.role):null,o=!this.extFxRearFromLights&&m?m.filter(a=>"brake"===a.role||"rear"===a.role):null,p=[],q=[],r=[],s=[],t=this.profile.lensMaterials?.map(a=>a.toLowerCase())??null,u=(a,b)=>{if(!t)return!1;let c=a.userData.kn5??[];return[a.name,b.name,...c].some(a=>"string"==typeof a&&t.includes(a.toLowerCase()))},v=(a,b,c=!1)=>{let d="front"===b?this.frontCloneByOriginal:this.rearCloneByOriginal,e=d.get(a);if(!e){e=a.clone(),(0,h.V)(e,a,"emissive");let f=!!a.emissiveMap,g=f?0xffffff:"front"===b?this.profile.color:0xff1e12;e.userData={...a.userData,__headlightClone:!0,__lampSide:b,__lampLit:g},!f&&e.map&&(0===a.emissiveIntensity||c)&&(e.emissiveMap=("front"===b?(0,j.f)(e.map):null)??e.map),d.set(a,e);let i="front"===b?this.frontBoosted:this.rearBoosted,k=c&&e.transparent&&e.opacity<.6;i.push({mat:e,baseEmissive:a.emissive.clone(),baseIntensity:a.emissiveIntensity,hasOwnEmissiveMap:f,...c?{namedLens:c}:{},...k?{baseOpacity:e.opacity,litOpacity:.9}:{}})}return e},w=this.replacedSlots.length;for(let h of c)h!==this.group&&h.traverse(c=>{if(!(c instanceof b.kE))return;for(let b=c;b&&b!==a;b=b.parent)if("STEER"===b.name||"STEER_BASE"===b.name)return;let h=c.geometry,i=!1;h&&(h.boundingBox||h.computeBoundingBox(),h.boundingBox&&(Q.multiplyMatrices(P,c.matrixWorld),O.copy(h.boundingBox).applyMatrix4(Q),(i=Number.isFinite(O.min.z)&&Number.isFinite(O.max.z))&&O.max.z-O.min.z<8&&(O.max.y>=d&&O.min.y<=e&&O.max.z>k&&(k=O.max.z),O.max.y>=f&&O.min.y<=g&&O.min.z<l&&(l=O.min.z))));let j=i&&O.min.z>.5,m=i&&O.max.z<-.5,t=Array.isArray(c.material),w=t?c.material:[c.material];if(i){if(n&&n.length>0&&U(c,a,w,n)){let a=(O.min.y+O.max.y)*.5,b=O.max.z;if(O.min.x<-.15&&O.max.x>.15&&O.max.x-O.min.x>.45){let c=.85*Math.max(Math.abs(O.min.x),Math.abs(O.max.x));p.push({x:c,y:a,z:b},{x:-c,y:a,z:b})}else p.push({x:(O.min.x+O.max.x)*.5,y:a,z:b})}if(o&&o.length>0&&U(c,a,w,o)){let a=(O.min.y+O.max.y)*.5,b=O.min.z;if(O.min.x<-.15&&O.max.x>.15&&O.max.x-O.min.x>.45){let c=.85*Math.max(Math.abs(O.min.x),Math.abs(O.max.x));q.push({x:c,y:a,z:b},{x:-c,y:a,z:b})}else q.push({x:(O.min.x+O.max.x)*.5,y:a,z:b})}}let x=null,y=!1;for(let a=0;a<w.length;a++){let d=w[a];if(!(d instanceof b.aV)||d.userData.__headlightClone||d.userData.__extLightsClone)continue;let e=!m&&u(d,c),f=e||!m&&(D.test(d.name)||D.test(c.name)),g=!f&&j&&!G.test(d.name)&&!G.test(c.name)&&(F.test(d.name)||F.test(c.name)),h=!f&&!g&&m&&!H.test(d.name)&&!H.test(c.name)&&(E.test(d.name)||E.test(c.name)),k=!f&&!g&&!h&&m&&!H.test(d.name)&&!H.test(c.name)&&(F.test(d.name)||F.test(c.name)),l=f||g?"front":h||k?"rear":null;if(!l){i&&d.transparent&&d.opacity>.12&&!d.userData.__lampCoverCleared&&s.push({mat:d,box:O.clone(),name:`${c.name} ${d.name}`});continue}y=!0;let n=v(d,l,e&&"front"===l);t?((x??(x=w.slice()))[a]=n,this.replacedSlots.push({mesh:c,index:a,original:d,clone:n})):(c.material=n,this.replacedSlots.push({mesh:c,index:null,original:d,clone:n}))}x&&(c.material=x),y&&i&&r.push(O.clone())});let x=this.profile.lensIslands;if(x&&x.length>0){let a=new Map;for(let b=w;b<this.replacedSlots.length;b++){let c=this.replacedSlots[b];if("front"!==c.clone.userData.__lampSide||c.clone.userData.__lampIslands)continue;let d=a.get(c.clone)??[];d.push({geometry:c.mesh.geometry,materialIndex:c.index}),a.set(c.clone,d)}for(let[b,c]of a){b.userData.__lampIslands=!0;let a=(0,i.f)(c,x,b.map??b.emissiveMap);if(!a)continue;b.emissiveMap=a,b.emissive.setHex(0),b.emissiveIntensity=0,b.userData.__lampLit=this.profile.color;let d=this.frontBoosted.find(a=>a.mat===b);d&&(d.islandMask=!0,d.baseEmissive.setHex(0),d.baseIntensity=0)}}for(let a of s){if(!r.some(b=>b.intersectsBox(a.box))||J.test(a.name)||a.box.max.z-a.box.min.z>1.2&&!I.test(a.name))continue;let b=a.mat.color;Math.max(b.r,b.g,b.b)>.25||(a.mat.opacity=.12,a.mat.userData.__lampCoverCleared=!0)}if(p.length>0){let a=n&&n.length>0?S(n[0].color):null;this.applyFrontPlacements(p,{colorHex:a})}if(q.length>0){let a=o?.find(a=>"brake"===a.role)??o?.[0];this.applyRearPlacements(q,S(a?.color))}if(!this.profile.measured){if(k>1.2&&k<4){let a=Math.max(this.profile.frontZM,k-.04);for(let b of this.frontFlares)b.position.z=a+.06}if(l<-1.2&&l>-4){let a=Math.min(this.profile.rearZM,l+.04);for(let b of this.rearFlares)b.position.z=a-.06}}this.lensLevel>0&&this.applyFrontBoost(3===this.lensLevel?1:this.lensLevel,3===this.lensLevel),this.rearGlow&&this.applyRearBoost(!0,this.braking)}applyFrontBoost(a,b=!1){for(let c of this.frontBoosted)if(a>0){c.mat.emissive.setHex(c.hasOwnEmissiveMap&&!c.islandMask?0xffffff:this.profile.color);let d=2===a?10:c.islandMask?8:c.hasOwnEmissiveMap||c.namedLens?6:b?3:4.5;c.mat.emissiveIntensity=Math.max(c.baseIntensity,d),void 0!==c.litOpacity&&(c.mat.opacity=c.litOpacity)}else c.mat.emissive.copy(c.baseEmissive),c.mat.emissiveIntensity=c.baseIntensity,void 0!==c.baseOpacity&&(c.mat.opacity=c.baseOpacity)}applyRearBoost(a,b){for(let c of this.rearBoosted)if(a){c.mat.emissive.setHex(c.hasOwnEmissiveMap?0xffffff:0xff1e12);let a=b?n:m,d=c.hasOwnEmissiveMap?a.own:a.plain;c.mat.emissiveIntensity=Math.max(c.baseIntensity,d)}else c.mat.emissive.copy(c.baseEmissive),c.mat.emissiveIntensity=c.baseIntensity}setEnabled(a,c=!1,d,e=!1){this.scanMaterials(),this.enabled=a;let f=this.hasFront?this.flashing?2:+!!a:0;if(f!==this.frontLevel){this.frontLevel=f;let a=2===f;for(let b=0;b<this.spots.length;b++){let c=this.spots[b];c.intensity=0===f?0:this.spotIntensity*(a?2.2:1),c.distance=this.profile.distanceM*(a?1.6:1),c.target.position.copy(a?this.highAims[b]:this.lowAims[b])}let b=a?2.4:1;this.frontMat.color.setHex(this.profile.color).multiplyScalar(a?7:1);for(let a=0;a<this.frontFlares.length;a++){let c=this.frontFlares[a];c.scale.setScalar((this.frontFlareBaseSizes[a]??this.profile.flareSizeM)*b),c.visible=f>0&&!e}}let g=f>0?f:this.lensesLit&&this.hasFront?3:0;g!==this.lensLevel&&(this.lensLevel=g,this.applyFrontBoost(3===g?1:g,3===g));let h=f>0,i=2===f?1:.9,j=a||c,k=j||this.lensesLit&&this.hasFront,l=c?.92:.36;if(j!==this.rearActive||c!==this.braking||k!==this.rearGlow){this.rearActive=j,this.braking=c,this.rearGlow=k;let a=c?1.32:1;for(let b=0;b<this.rearFlares.length;b++)this.rearFlares[b].scale.setScalar(this.rearFlareBaseSizes[b]*a);this.applyRearBoost(k,c)}if(!h)for(let a of(this.frontMat.opacity=0,this.frontFlares))a.visible=!1;if(!j)for(let a of(this.rearMat.opacity=0,this.rearFlares))a.visible=!1;if(h||j)if(d){if(this.group.updateWorldMatrix(!0,!0),L.set(0,0,1).transformDirection(this.group.matrixWorld),d.getWorldPosition(M),h){let a=0;for(let c of this.frontFlares){if(e){c.visible=!1;continue}K.setFromMatrixPosition(c.matrixWorld),N.subVectors(M,K);let d=N.lengthSq();if(d<=1e-6){c.visible=!1;continue}let f=N.dot(L),g=f>.1?b.rB.smoothstep(f/Math.sqrt(d),.12,.55):0;c.visible=g>.01,g>a&&(a=g)}this.frontMat.opacity=i*a}if(j){let a=0;for(let c of this.rearFlares){K.setFromMatrixPosition(c.matrixWorld),N.subVectors(M,K);let d=N.lengthSq();if(d<=1e-6){c.visible=!1;continue}let e=-N.dot(L),f=e>.1?b.rB.smoothstep(e/Math.sqrt(d),.05,.45):0;c.visible=f>.01,f>a&&(a=f)}this.rearMat.opacity=l*a}}else{if(h)for(let a of(this.frontMat.opacity=e?0:i,this.frontFlares))a.visible=!e;if(j)for(let a of(this.rearMat.opacity=l,this.rearFlares))a.visible=!0}}beam(a){if(0===this.frontLevel)return!1;let b=this.profile,c=2===this.frontLevel,d=this.group.matrixWorld;return a.pos.set(0,b.heightM+.52,b.frontZM).applyMatrix4(d),a.dir.set(0,c?b.heightM+.75:.18,b.frontZM+(c?150:90)).applyMatrix4(d).sub(a.pos).normalize(),a.intensity=1.85*b.intensity*(c?2.2:1),a.range=b.distanceM*(c?1.6:1),!0}lampBeam(a,b){if(0===this.frontLevel)return!1;let c=this.profile,d=2===this.frontLevel,e=this.group.matrixWorld;return a.pos.set(b*c.halfWidthM,c.heightM,c.frontZM).applyMatrix4(e),a.dir.set(b*c.halfWidthM,d?c.heightM+.4:c.heightM-(c.heightM-.18)*.5,c.frontZM+(d?150:90)).applyMatrix4(e).sub(a.pos).normalize(),a.intensity=1.85*c.intensity*(d?2.2:1)*.5,a.range=c.distanceM*(d?1.6:1),a.lowBeam=!d,!0}setLensesLit(a){this.lensesLit=a}setFlash(a){this.flashing=a}wetRoadLamps(a,b){if(!this.rearActive)return 0;let c=this.braking?1.3:.35,e=0;for(let f of[-1,0,1]){let g=0,h=0;o.set(0,0,0);for(let a=0;a<this.rearFlares.length;a++){let b=this.rearFlares[a].position.x;!(0===f&&Math.abs(b)>.05)&&(0===f||!(b*f<=.05))&&(o.add(K.setFromMatrixPosition(this.rearFlares[a].matrixWorld)),h=Math.max(h,this.rearFlareBaseSizes[a]),g++)}if(0===g)continue;let i=a[b+e]??=(0,d.j)();i.pos.copy(o).divideScalar(g),i.color.setRGB(1,.07,.035).multiplyScalar(c*Math.min(2,g)),i.radiusM=.5*h,i.dir=null,i.coneCos=-2,e++}return e}get isOn(){return this.enabled}get isFlashing(){return this.hasFront&&this.flashing}get isBraking(){return this.braking}dispose(){for(let a of(this.applyFrontBoost(0),this.applyRearBoost(!1,!1),this.replacedSlots))if(null===a.index)a.mesh.material===a.clone&&(a.mesh.material=a.original);else if(Array.isArray(a.mesh.material)&&a.mesh.material[a.index]===a.clone){let b=a.mesh.material.slice();b[a.index]=a.original,a.mesh.material=b}for(let a of(this.replacedSlots.length=0,this.frontBoosted))a.mat.dispose();for(let a of this.rearBoosted)a.mat.dispose();if(this.frontBoosted.length=0,this.rearBoosted.length=0,this.frontCloneByOriginal.clear(),this.rearCloneByOriginal.clear(),this.pooled){let a=(0,g.l)(this.group);a?.flares===this.pooled&&(a.flares=null)}if(this.group.removeFromParent(),this.hostsAll&&!this.shaped)for(let a of this.spots)a.removeFromParent(),a.target.removeFromParent(),a.dispose();else if(this.spotHost)for(let a of this.spots)a.intensity=0,a.shadow.autoUpdate=!1;this.frontMat.dispose(),this.rearMat.dispose()}},"R",0,function(a){a.traverse(a=>V.get(a)?.prepareMaterials())},"S",0,C,"T",0,2.6,"V",0,z,"i",0,function(a,b,c=!1,d=!1){return d&&!A(a)?0:"high"===b||"ultra"===b?2:1},"l",0,.72,"m",0,a=>!1!==y(a).frontLamps,"q",0,.8])},82426,a=>{let b=(a,b,c)=>Math.min(c,Math.max(b,a)),c=(a,b,c)=>a+(b-a)*c,d=(a,c,d)=>{let e=b((d-a)/(c-a),0,1);return e*e*(3-2*e)};function e(a,b){let c=a*b.reduce((a,[,b])=>a+b,0);for(let[a,d]of b){if(c<d)return a;c-=d}return b[b.length-1][0]}let f={clear:[["none",.6],["altocumulus",.4],["altostratus",0]],broken:[["none",.3],["altocumulus",.45],["altostratus",.25]],grey:[["none",.2],["altocumulus",.3],["altostratus",.5]]},g={clear:[["none",.25],["cirrus",.45],["cirrocumulus",.15],["cirrostratus",.15]],broken:[["none",.3],["cirrus",.4],["cirrocumulus",.1],["cirrostratus",.2]],grey:[["none",.5],["cirrus",.2],["cirrocumulus",0],["cirrostratus",.3]]};function h(a,c,d){let e=b(1-c/(1-d),.001,.999),f=b(1-a,.001,.999);return b(Math.log(e)/Math.log(f),.05,40)}let i={altitude:0,height:0,densityScale:0,shapeAmount:1,shapeDetailAmount:1,weatherExponent:1,shapeAlteringBias:.35,coverageFilterWidth:.6,shadow:!1};function j(a,b){return Object.assign(a,b.densityScale>1e-5&&b.height>1?b:i)}function k(a,b,c){return Math.max(d(a.deckOnset,Math.min(1,a.deckOnset+.3),b),d(0,.25,c))}function l(a,e,f,g={coverage:.24,layers:[{...i},{...i},{...i},{...i}]}){let m=b(e,0,1),n=b(f,0,1),o=c(.24,.38,d(.3,.95,m));g.coverage=o;let p=k(a,m,n);{let e=c(a.fairWeather>0?.12+.43*a.fairWeather:0,.9,d(0,.75,m)),f=b(a.growth*c(.55,1.25,d(.15,.7,m)),0,1),i=c(350,3e3,Math.pow(f,1.4))*c(1,.45,p),k=c(.6,.45,p);j(g.layers[0],{altitude:c(a.cumulusBase,450,Math.max(n,.5*p)),height:i,densityScale:e>.01?c(.2,.3,n):0,shapeAmount:1,shapeDetailAmount:1,weatherExponent:h(e,o,k),shapeAlteringBias:.35,coverageFilterWidth:k,shadow:!0})}{let e=d(.3,.75,n);if("altocumulus"===a.mid){let f=b(c(.25,.8,a.midAmount)*c(.75,1.15,d(.1,.8,m)),0,.95);j(g.layers[1],{altitude:a.midAltitude,height:a.midThickness,densityScale:c(.08,.14,a.midAmount)*(1-e),shapeAmount:1,shapeDetailAmount:1,weatherExponent:h(f,o,.5),shapeAlteringBias:.45,coverageFilterWidth:.5,shadow:!0})}else if("altostratus"===a.mid){let b=c(.85,.97,a.midAmount);j(g.layers[1],{altitude:a.midAltitude,height:a.midThickness,densityScale:c(.025,.05,a.midAmount)*c(.6,2.2,d(.2,.9,m))*(1-e),shapeAmount:.35,shapeDetailAmount:.5,weatherExponent:h(b,o,.6),shapeAlteringBias:.5,coverageFilterWidth:.6,shadow:!0})}else j(g.layers[1],i)}{let b=1-d(.6,.95,p);if("cirrus"===a.high){let d=c(.35,.75,a.highAmount);j(g.layers[2],{altitude:a.highAltitude,height:450,densityScale:c(.003,.007,a.highAmount)*b,shapeAmount:.4,shapeDetailAmount:0,weatherExponent:h(d,o,.5),shapeAlteringBias:.35,coverageFilterWidth:.5,shadow:!1})}else if("cirrostratus"===a.high)j(g.layers[2],{altitude:a.highAltitude,height:600,densityScale:c(.0016,.0032,a.highAmount)*b,shapeAmount:.15,shapeDetailAmount:0,weatherExponent:h(.95,o,.6),shapeAlteringBias:.5,coverageFilterWidth:.6,shadow:!1});else if("cirrocumulus"===a.high){let d=c(.4,.7,a.highAmount);j(g.layers[2],{altitude:a.highAltitude,height:300,densityScale:c(.007,.012,a.highAmount)*b,shapeAmount:1,shapeDetailAmount:1,weatherExponent:h(d,o,.45),shapeAlteringBias:.45,coverageFilterWidth:.45,shadow:!1})}else j(g.layers[2],i)}{let b=p*c(c(.85,.6,a.deckLumps),1,Math.max(.6*d(.8,1,m),n));j(g.layers[3],{altitude:c(a.deckBase,420,n),height:c(450,900,d(.6,1,m))+2400*Math.pow(n,.8),densityScale:b>.02?c(c(.015,.04,a.deckLumps),.3,d(0,.6,n)):0,shapeAmount:1,shapeDetailAmount:1,weatherExponent:1,shapeAlteringBias:.5,coverageFilterWidth:o/Math.max(b,.02),shadow:!0})}return g}a.s(["C",0,l,"q",0,function(a,b,d){let h,i=(h=a>>>0,()=>{let a=h=h+0x6d2b79f5>>>0;return a=Math.imul(a^a>>>15,1|a),(((a^=a+Math.imul(a^a>>>7,61|a))^a>>>14)>>>0)/0x100000000}),j=b<.12?"clear":b<.6&&d<.05?"broken":"grey",k=c(80,140,i()),l=[i(),i()],m=[i(),i(),i()],n=2*i()*Math.PI,o=c(750,1500,i()),p=i(),q=i(),r=e(i(),f[j]),s=c(2600,4600,i()),t=i(),u=i(),v=e(i(),g[j]),w=c(6500,8e3,i()),x=i(),y=c(600,1200,i()),z=c(.5,.65,i()),A=i();return{seed:a,repeat:k,offset:l,shapeOffset:m,calmDriftRad:n,cumulusBase:o,fairWeather:p<.2?0:(p-.2)/.8,growth:q,mid:r,midAltitude:s,midThickness:"altostratus"===r?c(700,1500,t):c(250,600,t),midAmount:u,high:v,highAltitude:w,highAmount:x,deckBase:y,deckOnset:z,deckLumps:A}},"u",0,function(a,b,c){let[d,e,f,g]=l(a,b,c).layers,h=[],i=g.height>0;if(i){let d=k(a,b,c);h.push(c>.25?"nimbostratus":d>.9&&a.deckLumps<.35?"stratus":"stratocumulus")}return d.height>0&&(i&&c>.25?h.push("scud"):h.push(d.height>2e3?"cumulus congestus":d.height>800?"cumulus mediocris":"cumulus humilis")),e.height>0&&h.push(a.mid),f.height>0&&h.push(a.high),h}])},56211,a=>{let b={m1:2610/16384,m2:2523/4096*128,c1:.8359375,c2:2413/4096*32,c3:2392/4096*32,peakNits:1e4},c={rec709ToRec2020:[.627404,.329282,.0433136,.069097,.91954,.0113612,.0163916,.0880132,.895595],rec2020ToRec709:[1.660491,-.5876411,-.0728499,-.1245505,1.1328999,-.0083494,-.0181508,-.1005789,1.1187297],rec2020ToLms:[1688/4096,2146/4096,262/4096,683/4096,2951/4096,462/4096,99/4096,309/4096,3688/4096],lmsToRec2020:[3.4366066943330793,-2.5064521186562705,.0698454243231915,-.7913295555989289,1.983600451792291,-.192270896193362,-.0259498996905927,-.0989137147117265,1.1248636144023192],lmspToIctcp:[.5,.5,0,6610/4096,-13613/4096,7003/4096,17933/4096,-17390/4096,-543/4096],ictcpToLmsp:[1,.00860903703793281,.11102962500302593,1,-.00860903703793281,-.11102962500302593,1,.5600313357106791,-.3206271749873188]},d={targetPeakNits:250,isSdr:!0,inputScale:1.75,alpha:.25,midPoint:.538,linearSection:.444,toeStrength:1.28,blendRatio:.6,fadeStart:.98,fadeEnd:1.16};function e(a){let c=Math.max(0,a)*(100/b.peakNits);if(c<=0)return 0;let d=Math.pow(c,b.m1);return Math.pow((b.c1+b.c2*d)/(1+b.c3*d),b.m2)}let f=(a,b,c,d)=>[a[0]*b+a[1]*c+a[2]*d,a[3]*b+a[4]*c+a[5]*d,a[6]*b+a[7]*c+a[8]*d];function g(a=d){let b=a.targetPeakNits/100,h=function(a,b=.25,c=.538,d=.444,e=1.28){let f=(d-1)/(b-1),g=-a*f*Math.exp(d/f);return{peakIntensity:a,alpha:b,midPoint:c,linearSection:d,toeStrength:e,kA:a*d+a*f,kB:g,kC:-1/(f*a)}}(b,a.alpha,a.midPoint,a.linearSection,a.toeStrength);return{peakFb:b,correction:a.isSdr?1/b:1,inputScale:a.inputScale,midPoint:a.midPoint,linearLimit:a.linearSection*b,toeStrength:a.toeStrength,kA:h.kA,kB:h.kB,kC:h.kC,targetUcs:function(a,b,d){let[g,h,i]=f(c.rec2020ToLms,a,b,d);return f(c.lmspToIctcp,e(g),e(h),e(i))}(b,b,b)[0],blendRatio:a.blendRatio,fadeStart:a.fadeStart,fadeEnd:a.fadeEnd,outMax:a.isSdr?1:b}}let h=g();a.s(["C",0,100,"H",0,h,"J",0,.4,"R",0,b,"o",0,g,"v",0,d,"x",0,c])},434762,a=>{let b=a=>Number.isInteger(a)?`${a}.0`:`${a}`,c=`
float lcLowBeam( float h, float v ) {
	float cut = ${b(.5)} + clamp( ( h - ${b(1)} ) * ${b(.27)}, 0.0, ${b(1.2)} );
	float d = cut - v;
	float edge = smoothstep( -${b(.35)}, ${b(.55)}, d );
	float vert = 1.0 / ( 1.0 + pow( max( d - ${b(.8)}, 0.0 ) / ${b(3)}, ${b(2.6)} ) );
	float hotX = ( h - ${b(1.5)} ) / ${b(9)};
	float wideX = h / ( ${b(22)} + ${b(1.2)} * max( d, 0.0 ) );
	float stray = ${b(.03)} * exp( - ( v * v ) / ${b(144)} ) * exp( - ( h * h ) / ${b(900)} );
	return edge * vert * ( ${b(.6)} * exp( - hotX * hotX ) + ${b(.4)} * exp( - wideX * wideX ) ) + stray * ( 1.0 - edge );
}
`,d=`
float lcBell( float x ) {
	float x2 = x * x;
	return 1.0 / ( 1.0 + x2 * ( 1.0 + 0.5 * x2 ) );
}
float lcLowBeamLite( float h, float v ) {
	float cut = ${b(.5)} + clamp( ( h - ${b(1)} ) * ${b(.27)}, 0.0, ${b(1.2)} );
	float d = cut - v;
	float edge = smoothstep( -${b(.35)}, ${b(.55)}, d );
	float q = max( d - ${b(.8)}, 0.0 ) / ${b(3)};
	float hot = lcBell( ( h - ${b(1.5)} ) / ${b(9)} );
	float wide = lcBell( h / ( ${b(22)} + ${b(1.2)} * max( d, 0.0 ) ) );
	return edge / ( 1.0 + q * q ) * ( ${b(.6)} * hot + ${b(.4)} * wide );
}
`;a.s(["$",0,.03,"B",0,d,"E",0,.8,"I",0,c,"J",0,12,"Y",0,1.2,"Z",0,.27,"_",0,1.2,"a",0,.6,"b",0,.55,"d",0,3,"k",0,30,"l",0,2.6,"q",0,1.5,"r",0,1,"s",0,9,"v",0,22,"y",0,.5,"z",0,.35])},314394,104857,a=>{var b=a.i(190072);let c=new WeakMap,d=(a,b,c,d,e,f,g,h)=>{if(1e-12>=Math.abs((e-c)*(h-d)-(g-c)*(f-d)))return!1;let i=(a-e)*(d-f)-(c-e)*(b-f),j=(a-g)*(f-h)-(e-g)*(b-h),k=(a-c)*(h-d)-(g-c)*(b-d);return!((i<0||j<0||k<0)&&(i>0||j>0||k>0))};a.s(["f",0,function(a,e,f){if(0===a.length||0===e.length||"u"<typeof document)return null;let g=f?.channel??0,h=f?.image,i=Math.min(1024,Math.max(64,h?.width??512)),j=`${g}:${i}:${e.map(a=>a.join(",")).join(";")}:${a.map(a=>`${a.geometry.uuid}/${a.materialIndex}`).join(",")}`,k=c.get(a[0].geometry)??new Map;if(c.set(a[0].geometry,k),k.has(j))return k.get(j)??null;let l=[],m=[];for(let b of a){let a=b.geometry.getAttribute(0===g?"uv":`uv${g}`);if(a)for(let c of function(a){let b=a.geometry,c=b.getIndex(),d=c?c.count:b.getAttribute("position")?.count??0;if(null!==a.materialIndex&&b.groups.length>0){let e=b.groups.filter(b=>b.materialIndex===a.materialIndex);if(0===e.length)return[];let f=[];for(let a of e){let b=Math.max(0,a.start),e=Math.min(d,a.start+a.count);for(let a=b;a<e;a++)f.push(c?c.getX(a):a)}return f}let e=Array(d-0);for(let a=0;a<d;a++)e[a-0]=c?c.getX(a):a;return e}(b))l.push(a.getX(c)),m.push(a.getY(c))}let n=function(a,b,c){let e=Math.floor(a.length/3),f=new Int32Array(e);for(let a=0;a<e;a++)f[a]=a;let g=a=>{for(;f[a]!==a;)f[a]=f[f[a]],a=f[a];return a},h=new Map;for(let c=0;c<3*e;c++){let d=1e6*Math.round(4096*a[c])+Math.round(4096*b[c]),e=c/3|0,i=h.get(d);if(void 0===i)h.set(d,e);else{let a=g(i),b=g(e);a!==b&&(f[a]=b)}}let i=new Map;for(let[f,h,j=1]of c)for(let c=0;c<e;c++){let e=3*c,k=Math.floor(Math.min(a[e],a[e+1],a[e+2])),l=Math.floor(Math.min(b[e],b[e+1],b[e+2]));if(d(f,h,a[e],b[e],a[e+1],b[e+1],a[e+2],b[e+2])||(0!==k||0!==l)&&d(f,h,a[e]-k,b[e]-l,a[e+1]-k,b[e+1]-l,a[e+2]-k,b[e+2]-l)){let a=g(c);i.set(a,Math.max(i.get(a)??0,j))}}let j=new Float32Array(e).fill(-1);if(0===i.size)return j;for(let a=0;a<e;a++)j[a]=i.get(g(a))??-1;return j}(l,m,e),o=n.length,p=null;if(n.some(a=>a>=0)){let a=document.createElement("canvas");a.width=i,a.height=i;let c=a.getContext("2d");if(c){c.fillStyle="#000",c.fillRect(0,0,i,i),c.lineJoin="round";for(let a=0;a<o;a++){let b=n[a];if(b<0)continue;let d=3*a,e=Math.round(255*Math.min(1,Math.max(0,b)));c.fillStyle=c.strokeStyle=`rgb(${e},${e},${e})`,c.lineWidth=1.5,c.beginPath();let f=Math.floor(Math.min(l[d],l[d+1],l[d+2])),g=Math.floor(Math.min(m[d],m[d+1],m[d+2]));c.moveTo((l[d]-f)*i,(m[d]-g)*i),c.lineTo((l[d+1]-f)*i,(m[d+1]-g)*i),c.lineTo((l[d+2]-f)*i,(m[d+2]-g)*i),c.closePath(),c.fill(),c.stroke()}let d=new b.Nk(a);d.flipY=!1,d.channel=g,d.wrapS=f?.wrapS??b.FP,d.wrapT=f?.wrapT??b.FP,d.colorSpace=b.Ik,d.needsUpdate=!0,p=d}}return k.set(j,p),p}],314394);let e=new WeakMap,f=(a,b,c)=>{let d=Math.min(1,Math.max(0,(c-a)/(b-a)));return d*d*(3-2*d)};a.s(["f",0,function(a){let c=a.image;if(!c||"u"<typeof document)return null;let d=e.get(c);if(void 0!==d)return d;let g=null;try{let d=c.width??0,e=c.height??0;if(d>0&&e>0){let h=Math.min(1,512/Math.max(d,e)),i=Math.max(1,Math.round(d*h)),j=Math.max(1,Math.round(e*h)),k=document.createElement("canvas");k.width=i,k.height=j;let l=k.getContext("2d",{willReadFrequently:!0});if(l){l.drawImage(c,0,0,i,j);let d=l.getImageData(0,0,i,j),e=d.data;for(let a=0;a<e.length;a+=4){let b=Math.round(255*function(a,b,c,d=1){let e=Math.max(a,b,c),g=Math.min(a,b,c);return f(.55,.85,.2126*a+.7152*b+.0722*c)*(1-f(.3,.55,e>0?(e-g)/e:0))*d}(e[a]/255,e[a+1]/255,e[a+2]/255,e[a+3]/255));e[a]=e[a+1]=e[a+2]=b,e[a+3]=255}l.putImageData(d,0,0);let h=new b.Nk(k);h.flipY=a.flipY,h.wrapS=a.wrapS,h.wrapT=a.wrapT,h.channel=a.channel,h.offset.copy(a.offset),h.repeat.copy(a.repeat),h.center.copy(a.center),h.rotation=a.rotation,h.matrixAutoUpdate=a.matrixAutoUpdate,h.matrix.copy(a.matrix),h.colorSpace=b.Ik,h.needsUpdate=!0,g=h}}}catch{g=null}return e.set(c,g),g}],104857)},128856,a=>{let b={fromRain:.7,fullRain:.95,slotS:3.5,chance:.4,maxStrokes:3,strokeS:.045,gapS:[.06,.14],durationS:.55,boltShare:.5,distanceM:[1600,4200]};function c(a,b){let c=Math.imul(0x9e3779b9^a,0x85ebca6b)^Math.imul((0|b)+0x632be5ab,0xc2b2ae35);return c^=c>>>15,c=Math.imul(c,0x2c1b3c6d),c^=c>>>12,c=Math.imul(c,0x297a2d39),((c^=c>>>15)>>>0)/0x100000000}a.s(["l",0,b,"m",0,function(a,d,e){let f=Number.isFinite(e)?Math.min(1,Math.max(0,(e-b.fromRain)/(b.fullRain-b.fromRain))):0;if(f<=0||!Number.isFinite(d)||d<0)return null;let g=Math.floor(Number.isFinite(a)?a:1),h=Math.floor(d/b.slotS);for(let a=h;a>=Math.max(0,h-1);a--){if(c(g,7*a+1)>=b.chance*f)continue;let e=d-(a*b.slotS+c(g,7*a+2)*(b.slotS-b.durationS));if(e<0||e>b.durationS)continue;let h=1+Math.floor(c(g,7*a+3)*b.maxStrokes),i=0,j=0;for(let d=0;d<h;d++){let f=e-j;f>=0&&(i=Math.max(i,Math.min(1,f/.008)*Math.exp(-f/b.strokeS)*(1-.25*d)));let[h,k]=b.gapS;j+=h+(k-h)*c(g,7*a+10+d)}if(!(i<=.001))return{id:a,level:Math.min(1,i),bolt:c(g,7*a+4)<b.boltShare,bearing:c(g,7*a+5),reach:c(g,7*a+6),shape:Math.floor(1e9*c(g,7*a+7))}}return null},"x",0,c])},842305,a=>{var b=a.i(190072),c=a.i(139531),d=a.i(51686),e=a.i(58855),f=a.i(434762),g=a.i(920295);let h={low:2,medium:4,high:8,ultra:8},i=[["#include <common>","#include <common>\nvarying vec3 vLcBeamWorld;"],["#include <project_vertex>",`#include <project_vertex>
	{
		vec4 lcBeamWorld = vec4( transformed, 1.0 );
		#ifdef USE_BATCHING
			lcBeamWorld = batchingMatrix * lcBeamWorld;
		#endif
		#ifdef USE_INSTANCING
			lcBeamWorld = instanceMatrix * lcBeamWorld;
		#endif
		vLcBeamWorld = ( modelMatrix * lcBeamWorld ).xyz;
	}`]],j=a=>[["#include <common>",`#include <common>
#define LC_BEAMS ${a}
uniform vec4 uLcBeamPos[ LC_BEAMS ];
uniform vec4 uLcBeamDir[ LC_BEAMS ];
uniform vec3 uLcBeamColor;
uniform vec2 uLcBeamCone;
varying vec3 vLcBeamWorld;
${a>=h.high?f.B:""}`],["#include <lights_fragment_end>",`
	#if defined( RE_IndirectDiffuse )
	{
		// the surface's normal in world space (normal is in view space here)
		vec3 lcBeamRaw = ( vec4( normal, 0.0 ) * viewMatrix ).xyz;
		vec3 lcBeamN = dot( lcBeamRaw, lcBeamRaw ) > 1e-8 ? normalize( lcBeamRaw ) : vec3( 0.0, 1.0, 0.0 );
		for ( int i = 0; i < LC_BEAMS; i ++ ) {
			float lcI = uLcBeamPos[ i ].w;
			if ( lcI <= 0.0 ) continue;
			vec3 lcL = uLcBeamPos[ i ].xyz - vLcBeamWorld;
			float lcD = length( lcL );
			// beyond its reach (most of the circuit for any one car): nothing
			float lcR = lcD / uLcBeamDir[ i ].w;
			if ( lcR >= 1.0 ) continue;
			vec3 lcRay = - lcL / max( lcD, 1e-3 );
			vec3 lcFwd = uLcBeamDir[ i ].xyz;
			float lcZ = dot( lcRay, lcFwd );
			if ( lcZ <= uLcBeamCone.x ) continue;
${a>=h.high?`			// the point's angles off the beam's axis, right and up (the world's up: tangents in degrees)
			vec3 lcRight = vec3( - lcFwd.z, 0.0, lcFwd.x ) * inversesqrt( max( lcFwd.x * lcFwd.x + lcFwd.z * lcFwd.z, 1e-6 ) );
			vec3 lcUp = cross( lcRight, lcFwd );
			float lcSpot = ${g.T.toFixed(2)} * lcLowBeamLite( dot( lcRay, lcRight ) / lcZ * 57.29578, dot( lcRay, lcUp ) / lcZ * 57.29578 );`:"			float lcSpot = smoothstep( uLcBeamCone.x, uLcBeamCone.y, lcZ );"}
			float lcNdl = max( - dot( lcBeamN, lcRay ), 0.0 );
			// as a SpotLight with decay 0.8: softer falloff offsets grazing N\xb7L collapse on flat road
			float lcWin = 1.0 - lcR * lcR * lcR * lcR;
			irradiance += uLcBeamColor * ( lcI * lcSpot * lcNdl * lcWin * lcWin / pow( max( lcD, 0.1 ), 0.8 ) );
		}
	}
	#endif
#include <lights_fragment_end>`]],k=new WeakMap;a.s(["R",0,.58,"Z",0,.72,"c",0,260,"n",0,h,"y",0,function(a,f,g=0xf6f9ff){let h=Math.max(1,Math.round(f)),l=null,m=null,n=new Set,o=new Set;a.traverse(a=>{if(a.isMesh)for(let f of Array.isArray(a.material)?a.material:[a.material]){if(!f.isMeshStandardMaterial||o.has(f))continue;o.add(f);let a=k.get(f);if(a){a.uniforms.uLcBeamColor.value.set(g),n.add(a);continue}if(!l){let a=Array.from({length:h},()=>new b.$i(0,0,0,0)),c=Array.from({length:h},()=>new b.$i(0,0,1,1));l={n:h,pos:a,dir:c,uniforms:{uLcBeamPos:{value:a},uLcBeamDir:{value:c},uLcBeamColor:{value:new b.Es(g)},uLcBeamCone:{value:new b.wq(.8364626499151869,Math.cos(.58*.28))},uLcBeamCount:{value:0}}},m=j(h)}let p=l,q=m;k.set(f,p),n.add(p),(0,d.c)(f,`opponent-beams-${h}`,a=>{Object.assign(a.uniforms,p.uniforms),a.vertexShader=(0,c.f)(a.vertexShader,i,"opponent beams"),a.fragmentShader=(0,c.f)(a.fragmentShader,q,"opponent beams")}),(0,e.j)("opponent-beams",f,p.uniforms)}});let p=[],q=[];return{update(a,b,c){p.length=0;for(let d=0;d<b;d++){let b=a[d].pos.distanceTo(c);b>260||(q[d]=b,p.push(d))}for(let b of(p.sort((a,b)=>q[a]-q[b]),n)){let c=Math.min(h,b.n),d=0;for(let e=0;e<b.n;e++){let f=e<c&&e<p.length?a[p[e]]:null;if(!f){b.pos[e].w=0;continue}b.pos[e].set(f.pos.x,f.pos.y,f.pos.z,f.intensity),b.dir[e].set(f.dir.x,f.dir.y,f.dir.z,Math.max(1,f.range)),f.intensity>0&&d++}b.uniforms.uLcBeamCount.value=d}},dispose(){for(let a of n){for(let b of a.pos)b.w=0;a.uniforms.uLcBeamCount.value=0}}}}])},878828,a=>{let b=["view","shadows","probe","mirrors","post"],c=null,d=()=>({view:0,shadows:0,probe:0,mirrors:0,post:0}),e=()=>({renders:0,draws:0,triangles:0,submits:0,uploads:0,uploadBytes:0,ms:d(),passDraws:d(),passTriangles:d()});function f(a,c,d=e()){for(let e of(d.renders=a.renders-c.renders,d.draws=a.draws-c.draws,d.triangles=a.triangles-c.triangles,d.submits=a.submits-c.submits,d.uploads=a.uploads-c.uploads,d.uploadBytes=a.uploadBytes-c.uploadBytes,b))d.ms[e]=a.ms[e]-c.ms[e],d.passDraws[e]=a.passDraws[e]-c.passDraws[e],d.passTriangles[e]=a.passTriangles[e]-c.passTriangles[e];return d}a.s(["F",0,b,"I",0,f,"S",0,function(){return c},"f",0,function(a,b,c,d){let e=Math.max(b,1),f=Math.max(c,.001),g=a=>Math.round(10*a)/10;return{rendersPerFrame:g(a.renders/e),drawsPerFrame:Math.round(a.draws/e),ktrisPerFrame:Math.round(a.triangles/e/1e3),viewMs:Math.round(a.ms.view/f),shadowMs:Math.round(a.ms.shadows/f),probeRenderMs:Math.round(a.ms.probe/f),mirrorMs:Math.round(a.ms.mirrors/f),postMs:Math.round(a.ms.post/f),viewDraws:Math.round(a.passDraws.view/e),shadowDraws:Math.round(a.passDraws.shadows/e),probeDraws:Math.round(a.passDraws.probe/e),mirrorDraws:Math.round(a.passDraws.mirrors/e),postDraws:Math.round(a.passDraws.post/e),...d?{submitsPerFrame:g(a.submits/e),uploadsPerFrame:Math.round(a.uploads/e),uploadKBPerFrame:Math.round(a.uploadBytes/e/1024)}:{}}},"q",0,e,"v",0,function(a){c=a},"y",0,class{renderer;totals;webgpu;stack;restore;constructor(a){this.renderer=a,this.totals=e(),this.stack=[],this.restore=[],this.webgpu=!0===a.isWebGPURenderer;let b=a.info,d=!this.webgpu,f=()=>this.webgpu?b.render.drawCalls??0:b.render.calls??0,g=a.render,h=this,i=function(e,i){let j=e.name,k="string"==typeof j&&j.startsWith("Shadow Map")?"shadows":c??(e.isScene&&!0!==i.isOrthographicCamera?"view":"post"),l=f(),m=b.render.triangles??0;h.open(k);try{return g.call(a,e,i)}finally{let a=d&&b.autoReset;h.close(a?f():f()-l,a?b.render.triangles??0:(b.render.triangles??0)-m)}};if(a.render=i,this.restore.push(()=>{a.render===i&&(a.render=g)}),!this.webgpu){let c=a.shadowMap,d=c.render,e=(a,e,g)=>{if(!c.enabled||!(c.autoUpdate||c.needsUpdate)||0===a.length)return void d.call(c,a,e,g);let h=f(),i=b.render.triangles??0;this.open("shadows");try{d.call(c,a,e,g)}finally{this.close(f()-h,(b.render.triangles??0)-i,!1)}};c.render=e,this.restore.push(()=>{c.render===e&&(c.render=d)})}let j=a.backend?.device?.queue;if(j){let a=j.submit,b=j.writeBuffer,c=this.totals,d=function(b){return c.submits++,a.call(this,b)},e=function(a,d,e,f,g){c.uploads++;let h=e.BYTES_PER_ELEMENT??1;return c.uploadBytes+=void 0!==g?g*h:e.byteLength-(f??0)*h,b.call(this,a,d,e,f,g)};j.submit=d,j.writeBuffer=e,this.restore.push(()=>{j.submit===d&&(j.submit=a),j.writeBuffer===e&&(j.writeBuffer=b)})}}open(a){this.stack.push({pass:a,t0:performance.now(),childMs:0,childDraws:0,childTris:0})}close(a,b,c=!0){let d=this.stack.pop();if(!d)return;let e=performance.now()-d.t0,f=this.totals;f.ms[d.pass]+=e-d.childMs;let g=Math.max(0,a-d.childDraws);f.passDraws[d.pass]+=g,f.passTriangles[d.pass]+=Math.max(0,b-d.childTris),c&&f.renders++;let h=this.stack[this.stack.length-1];h?(h.childMs+=e,h.childDraws+=a,h.childTris+=b):(f.draws+=a,f.triangles+=b)}snapshot(a){return function(a,b=e()){return f(a,e(),b)}(this.totals,a)}dispose(){for(let a of this.restore.splice(0).reverse())a();this.stack.length=0}},"z",0,function(a,c){for(let d of(a.renders+=c.renders,a.draws+=c.draws,a.triangles+=c.triangles,a.submits+=c.submits,a.uploads+=c.uploads,a.uploadBytes+=c.uploadBytes,b))a.ms[d]+=c.ms[d],a.passDraws[d]+=c.passDraws[d],a.passTriangles[d]+=c.passTriangles[d];return a}])},31123,136351,a=>{var b=a.i(190072),c=a.i(503e3),d=a.i(705728),e=a.i(406663),f=a.i(3163);let g=[.028,.038,.064],h=[.007,.01,.024],i=[.026,.03,.042],j=a=>`vec3(${a.map(a=>a.toFixed(4)).join(", ")})`,k=a=>Math.min(1,Math.max(0,(-a-3)/10));function l(a,b,c){return a*a*(1-Math.min(1,Math.max(0,(b-.2)/.5)))*(1-Math.min(1,2*c))}a.s(["A",0,g,"H",0,k,"J",0,l,"Q",0,h,"V",0,i,"l",0,function(a,b,c,d,e,f){return`
  {
    float lcSkyH = dot(${b}, ${c});
    ${a} += mix(${j(g)}, ${j(h)}, smoothstep(-0.04, 0.55, lcSkyH)) * ${d};
    if (${e} > 0.002 && lcSkyH > 0.03) {
      // one star in about one cell in seventy, on a lattice of cells over the sphere of directions
      vec3 lcCell = floor(${b} * 360.0);
      vec3 lcRnd = fract(sin(vec3(
        dot(lcCell, vec3(127.1, 311.7, 74.7)),
        dot(lcCell, vec3(269.5, 183.3, 246.1)),
        dot(lcCell, vec3(113.5, 271.9, 124.6))
      )) * 43758.5453);
      if (lcRnd.x > 0.989) {
        vec3 lcStar = normalize((lcCell + 0.15 + 0.7 * fract(lcRnd * 7.31)) / 360.0);
        float lcPx = length(${b} - lcStar) / max(${f}, 1e-6);
        // most stars faint, a few bright; warmer and cooler ones; thinned out toward the hazy horizon
        float lcMag = 0.05 + 0.9 * pow(lcRnd.y, 9.0);
        vec3 lcTint = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.88, 0.72), lcRnd.z);
        ${a} += lcTint * (lcMag * exp(-lcPx * lcPx * 1.4) * smoothstep(0.03, 0.25, lcSkyH) * ${e});
      }
    }
  }`}],136351);let m=new b.Es(3815475),n=new b.Es(0xd8dde2);function o(a,c=new b.wq){let d,e,f=a.length(),g=a.x/f,h=a.y/f,i=a.z/f,j=Math.abs(g),k=Math.abs(h),l=Math.abs(i);k>j&&k>l?(d=h>0?-g:g,e=i):j>k&&j>l?(d=g>0?h:-h,e=i):(d=g,e=i>0?h:-h);let m=d*d,n=e*e,p=-2*m+2*n-3,q=Math.sqrt(Math.max(0,1.5+m-n-.5*Math.sqrt(Math.max(0,-24*m+p*p))))*(d>0?1:-1),r=Math.sqrt(6/(3-q*q))*e;return c.set(.5*q+.5,.5*r+.5)}let p=new b.cE,q=new b.cE,r=new b.cE,s=new b.wq,t=new b.wq;a.s(["F",0,m,"J",0,n,"K",0,30,"O",0,function(a,b){return{preset:"high"!==a||b?"low":"medium",resolutionScale:b?.5:"high"===a?1:.75}},"b",0,function(a){let b=Math.min(...a.layers.map(a=>a.height>0?a.altitude:1/0));return Number.isFinite(b)?b-50:1e6},"e",0,function({cloud:a,rain:c,sunElevationSin:d,volumetric:e,aerialActive:f,jitterReady:g}){let{smoothstep:h}=b.rB,j=c*(.75+.25*a),m=6.5*(1-.45*j),n=a*(.75+.25*c),o=k(b.rB.radToDeg(Math.asin(b.rB.clamp(d,-1,1)))),p=h(d,.02,.22);return{cloudsScale:m,cloudsGrey:Math.min(1,.7*j+.3*h(a,.8,1)),skyRadianceScale:6.5*(1-.35*j),bakeOvercast:n,skyOvercast:e?.3*h(a,.85,1)+.4*c:n,rainDeck:h(j,0,.35),rainDeckScale:m,nightSky:o*(1-.5*j),nightStars:l(o,a,c),cloudsNightGlow:[i[0]*o,i[1]*o,i[2]*o],showSunDisc:1-h(a,.55,.9),aerialRadianceScale:6.5*(1-.4*j),aerialGrey:Math.min(1,.65*j+.25*h(a,.8,1)),aerialStrength:f?.85*(1-.55*c):0,cloudShadowStrength:f&&e&&g?.34*p*(1-.85*j)*(1-.65*h(a,.78,1)):0}},"h",0,function(a=new b.nd){let g=new e.f((0,c.j)(30.1),(0,c.j)(f.E),0).toECEF(),h=d.f.WGS84.getEastNorthUpFrame(g,new b.nd),i=b.rB.degToRad(f.A),j=new b.cE(Math.sin(i),0,Math.cos(i)),k=new b.cE(-Math.cos(i),0,Math.sin(i)),l=new b.cE(0,1,0),m=new b.nd().makeBasis(k,j,l).transpose();return a.multiplyMatrices(h,m)},"l",0,6.5,"n",0,function(a,c,d,e,f,g){let h=.1>Math.hypot(a,c);return function(a,c,d,e,f,g=new b.wq){let h=Math.hypot(a,c);return h>0&&d>0?(r.set(0,1,0).transformDirection(e),p.setFromMatrixPosition(e).addScaledVector(r,1500),q.set(a/h,0,c/h).transformDirection(e),o(p.addScaledVector(q,-1e3),s),o(p.addScaledVector(q,2e3),t),g.subVectors(t,s).multiplyScalar(-f*d/2e3)):g.set(0,0)}(h?Math.sin(d):a,h?Math.cos(d):c,Math.max(2.5,2*Math.hypot(a,c)),e,f,g)}],31123)},300907,a=>{let b={value:1},c=new WeakSet;a.s(["$",0,b,"N",0,function(a){if(c.has(a))return a;c.add(a);let d=a.onBeforeCompile,e=a.customProgramCacheKey.bind(a);return a.onBeforeCompile=(c,e)=>{d.call(a,c,e),c.uniforms.uLcPointScale=b,c.vertexShader=c.vertexShader.replace("#include <common>","#include <common>\nuniform float uLcPointScale;").replace("#include <fog_vertex>","#include <fog_vertex>\n	gl_PointSize *= uLcPointScale;")},a.customProgramCacheKey=()=>`${e()}|lcPointScale`,a.needsUpdate=!0,a}])},30545,a=>{var b=a.i(190072),c=a.i(19447);let d=new WeakSet,e=new b.eW,f=new b.nd,g=new b.VQ;function h(a){let b=a.attributes.position;return b.isInterleavedBufferAttribute?b.data.version:b.version}function i(a,b){return g.min.set(a[b],a[b+1],a[b+2]),g.max.set(a[b+3],a[b+4],a[b+5]),e.intersectsBox(g)}a.s(["Y",0,d,"z",0,class{enabled=!0;culled=0;buildMs=0;worstMs=0;signature="";entries=new Map;queue=[];hidden=[];step(){if(!this.enabled)return;let a=(0,c.n)();if(a!==this.signature){this.signature=a;let b=new Set;for(let a of c.T)a.traverse(a=>{a.isMesh&&!a.isInstancedMesh&&!a.isSkinnedMesh&&!a.isBatchedMesh&&!1===a.matrixAutoUpdate&&a.geometry?.attributes.position&&!a.geometry.attributes._drift&&!(Array.isArray(a.material)?a.material:[a.material]).some(a=>a.positionNode)&&(b.add(a),this.entries.has(a)||this.queue.includes(a)||this.queue.push(a))});for(let a of this.entries.keys())b.has(a)||this.entries.delete(a);this.queue=this.queue.filter(a=>b.has(a))}if(!this.queue.length)return;let b=performance.now();for(;this.queue.length&&performance.now()-b<1;){let a=this.queue.shift(),b=performance.now();a.updateWorldMatrix(!0,!1),this.entries.set(a,{mesh:a,geometry:a.geometry,version:h(a.geometry),matrix:Float32Array.from(a.matrixWorld.elements),...function(a){let b=a.geometry,c=b.attributes.position,d=c.count,e=new Float32Array(3*d),f=a.matrixWorld.elements;for(let a=0;a<d;a++){let b=c.getX(a),d=c.getY(a),g=c.getZ(a);e[3*a]=f[0]*b+f[4]*d+f[8]*g+f[12],e[3*a+1]=f[1]*b+f[5]*d+f[9]*g+f[13],e[3*a+2]=f[2]*b+f[6]*d+f[10]*g+f[14]}let g=new Map,h=(a,b)=>(a+32768)*65536+(b+32768),i=b.index,j=b.drawRange.start,k=i?i.count:d,l=Math.min(k,j+(Number.isFinite(b.drawRange.count)?b.drawRange.count:k));for(let a=j;a+2<l;a+=3){let b=(i?i.getX(a):a)*3,c=(i?i.getX(a+1):a+1)*3,d=(i?i.getX(a+2):a+2)*3,f=Math.min(e[b],e[c],e[d]),j=Math.min(e[b+1],e[c+1],e[d+1]),k=Math.min(e[b+2],e[c+2],e[d+2]),l=Math.max(e[b],e[c],e[d]),m=Math.max(e[b+1],e[c+1],e[d+1]),n=Math.max(e[b+2],e[c+2],e[d+2]),o=h(Math.floor((f+l)/96),Math.floor((k+n)/96)),p=g.get(o);p?(f-2<p[0]&&(p[0]=f-2),j-2<p[1]&&(p[1]=j-2),k-2<p[2]&&(p[2]=k-2),l+2>p[3]&&(p[3]=l+2),m+2>p[4]&&(p[4]=m+2),n+2>p[5]&&(p[5]=n+2)):g.set(o,[f-2,j-2,k-2,l+2,m+2,n+2])}let m=new Map;for(let[a,b]of g){let c=h(Math.floor((Math.floor(a/65536)-32768)/8),Math.floor((a%65536-32768)/8)),d=m.get(c);d||m.set(c,d=[]),d.push(b)}let n=new Float32Array(6*m.size),o=new Int32Array(m.size+1),p=new Float32Array(6*g.size),q=0,r=0;for(let a of m.values()){let b=[1/0,1/0,1/0,-1/0,-1/0,-1/0];for(let c of(o[q]=r,a)){for(let a=0;a<3;a++)c[a]<b[a]&&(b[a]=c[a]),c[a+3]>b[a+3]&&(b[a+3]=c[a+3]);p.set(c,6*r),r++}n.set(b,6*q),q++}return o[q]=r,{tiles:n,cellStart:o,cells:p}}(a)});let c=performance.now()-b;this.buildMs+=c,c>this.worstMs&&(this.worstMs=c)}}hideOutside(a){if(this.enabled&&0!==this.entries.size){for(let b of(a.updateMatrixWorld(),f.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),e.setFromProjectionMatrix(f,a.coordinateSystem,a.reversedDepth??!1),this.entries.values())){let a=b.mesh;if(!a.visible)continue;if(a.geometry!==b.geometry||h(a.geometry)!==b.version||!function(a,b){for(let c=0;c<16;c++)if(a[c]!==Math.fround(b[c]))return!1;return!0}(b.matrix,a.matrixWorld.elements)){this.entries.delete(a),this.queue.push(a);continue}let{tiles:c,cellStart:e,cells:f}=b,g=!1;for(let a=0;a<e.length-1&&!g;a++)if(i(c,6*a)){for(let b=e[a];b<e[a+1];b++)if(i(f,6*b)){g=!0;break}}g||(a.visible=!1,this.hidden.push(a),d.add(a))}this.culled+=this.hidden.length}}restore(){for(let a of this.hidden)a.visible=!0,d.delete(a);this.hidden.length=0}}])},198962,a=>{var b=a.i(408560),c=a.i(139531);function d(){return"off"!==new URLSearchParams(window.location.search).get("specaa")}let e=(a,b,c)=>`{
	vec3 lcSaaDu = dFdx( ${b} - ${c} );
	vec3 lcSaaDv = dFdy( ${b} - ${c} );
	float lcSaaK = min( 0.318310 * ( dot( lcSaaDu, lcSaaDu ) + dot( lcSaaDv, lcSaaDv ) ), 0.18 );
	float lcSaaA = ${a} * ${a};
	${a} = sqrt( sqrt( min( lcSaaA * lcSaaA + lcSaaK, 1.0 ) ) );
}`,f=!1;a.s(["N",0,.15915494,"R",0,.18,"Y",0,d,"d",0,function(){!f&&d()&&(f=!0,b.Y.lights_physical_fragment=(0,c.f)(b.Y.lights_physical_fragment,[["material.roughness = min( material.roughness, 1.0 );",`material.roughness = min( material.roughness, 1.0 );
${e("material.roughness","normal","nonPerturbedNormal")}`],["material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );",`material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
	${e("material.clearcoatRoughness","clearcoatNormal","nonPerturbedNormal")}`]],"specular AA"))}])},19447,a=>{let b={value:0},c=new Set,d=null;function e(a){for(let b=a;b;b=b.parent)if(!b.visible)return!1;return!0}a.s(["K",0,b,"M",0,function(a){d?.(a)},"T",0,c,"V",0,e,"_",0,function(){b.value++},"n",0,function(){let a="";for(let b of c)a+=`${b.id}:${+!!e(b)}:${b.children.length};`;return a},"s",0,{armedFor:null,mover:null,enabled:!0},"y",0,function(a){d=a}])},17634,a=>{var b=a.i(190072),c=a.i(19447);let d=[.06,.1,.1,.1],e=Math.sin(b.rB.degToRad(3)),f=Math.tan(b.rB.degToRad(4));class g{valid=!1;refit=!1;camera=new b.Sc;matrix=new b.nd;frustum=new b.eW;viewport=new b.$i;dir=new b.cE;x=0;y=0;ceil=0;floor=0;r=0;R=0;at=0;epoch=-1;mapW=0;mapH=0;dirty=!1;changed=!1}let h=new b.as,i=new b.cE,j=new b.cE;a.s(["f",0,class{held=[];dir=new b.cE;signature="";counts={frames:0,refits:[],why:{}};constructor(a){for(let b=0;b<a;b++)this.held.push(new g),this.counts.refits.push(0)}invalidate(){for(let a of this.held)a.valid=!1}update(a,b,f,g,j){let k=performance.now(),l=c.K.value,m=(0,c.n)();m!==this.signature&&(this.signature=m,this.invalidate()),(0,c.M)(a=>{for(let b of this.held)b.valid&&b.frustum.intersectsBox(a)&&(b.changed=!0)});let n=this.dir.setFromMatrixPosition(b.matrixWorld).normalize(),o=Math.max(e,n.y);for(let b=0;b<this.held.length;b++){let c=this.held[b];if(c.refit=!1,b>=j){c.valid=!1;continue}let e=a._cameras[b],m=a._viewports[b];h.copy(e.quaternion).invert(),i.copy(e.position).applyQuaternion(h);let p=e.right,q=i.z,r=q-e.far,s=a.mapSize.x*m.z,t=a.mapSize.y*m.w,u=Math.cos(2*p/Math.min(s,t)*1*o*o/15),v=c.mapW===f&&c.mapH===g&&c.viewport.equals(m)&&Math.abs(p-c.r)<=.03*p,w=c.valid?c.epoch!==l||c.changed?"changed":k-c.at>500*(1+.17*b)?"age":v?c.dir.dot(n)<u?"sun":Math.hypot(i.x-c.x,i.y-c.y)+p>c.R?"slide":r<c.floor||q>c.ceil+120?"depth":null:"size":"new";if(w){this.counts.why[w]=(this.counts.why[w]??0)+1;let h=c.valid&&v?c.R:p*(1+d[Math.min(b,d.length-1)]),j=2*h/s,o=2*h/t;c.x=Math.round(i.x/j)*j,c.y=Math.round(i.y/o)*o,c.ceil=q+40,c.floor=r-6-(h-p);let u=c.camera;u.position.set(c.x,c.y,c.ceil).applyQuaternion(e.quaternion),u.quaternion.copy(e.quaternion),u.left=-h,u.right=h,u.top=h,u.bottom=-h,u.near=e.near,u.far=c.ceil-c.floor+e.near,u.coordinateSystem=e.coordinateSystem,u._reversedDepth=e.reversedDepth,u.layers.mask=e.layers.mask,u.updateProjectionMatrix(),u.updateMatrixWorld(),a._updateMatrix(u,c.matrix,c.frustum,m),c.valid&&v||(c.r=p),c.R=h,c.dir.copy(n),c.at=k,c.epoch=l,c.mapW=f,c.mapH=g,c.viewport.copy(m),c.valid=!0,c.changed=!1,c.refit=!0,this.counts.refits[b]++}}this.apply(a),this.counts.frames++}apply(a){for(let b=0;b<this.held.length;b++){let c=this.held[b];c.valid&&(a._matrices[b].copy(c.matrix),a._frustums[b].copy(c.frustum))}}reaches(a,b,c,d){let e=-j.setFromMatrixPosition(a.matrixWorld).applyMatrix4(b).z,g=this.dir,h=3+Math.min(150,4.4/Math.max(f,g.y/Math.max(.001,Math.hypot(g.x,g.z))));return e+h>=(0===d?-1/0:c.x)&&e-h<=c.y}stats(){return{frames:this.counts.frames,refits:[...this.counts.refits],why:{...this.counts.why}}}}])},279189,a=>{let b={dipStops:.4,bloomRise:.4,riseDeg:[2,5],fadeDeg:[25,35],coneDeg:[35,65],clear:[.3,.8],closeS:.5,openS:1.2},c=a=>a<=0?0:a>=1?1:a,d=(a,b,d)=>{let e=c((a-b)/(d-b));return e*e*(3-2*e)};a.s(["G",0,function(a,c,d){if(!(d>0))return a;let e=c>a?b.closeS:b.openS;return c+(a-c)*Math.exp(-d/e)},"j",0,a=>2**(-b.dipStops*c(a)),"o",0,function(a,c,e,f,g){let{riseDeg:h,fadeDeg:i,coneDeg:j,clear:k}=b,l=d(e,h[0],h[1])*(1-d(e,i[0],i[1]));if(!(l>0))return 0;let m=a.x*c.x+a.y*c.y+a.z*c.z;return Number.isFinite(m)?l*(1-d(180*Math.acos(Math.max(-1,Math.min(1,m)))/Math.PI,j[0],j[1]))*(1-d(Math.max(f,g),k[0],k[1])):0},"y",0,(a,d)=>a+b.bloomRise*c(d)])},51686,a=>{var b=a.i(190072),c=a.i(408560),d=a.i(300907),e=a.i(58855),f=a.i(835726),g=a.i(139531),h=a.i(887447);let i={keyColor:0xf3f1ff,keyIntensity:2.65,keyElevationDeg:62,fillIntensity:.14,environmentIntensity:.36,exposure:1.28,fogColor:725024};function j(a,c,d,e,f,g=1,h=[1,1,1]){let i=c.x-a.x,k=c.y-a.y,l=Math.max(1,Math.hypot(i,k,c.z-a.z)),m=b.rB.clamp(-k/l,.25,1),n=Math.max(1.6*l,Math.hypot(l,1.15*d));return{x:a.x,y:a.y,z:a.z,targetX:c.x,targetY:c.y,targetZ:c.z,color:e,intensity:f*l*l/(m*(1-(l/n)**4)**2),distance:n,angle:b.rB.clamp(Math.atan2(d,l),.45,1.15),penumbra:.75,pool:{x:c.x,z:c.z,radiusM:d,weight:g,srgb:h}}}let k=[.028,.044,.078],l=`vec3( ${k.join(", ")} )`,m=a=>!!a&&"object"==typeof a&&"number"==typeof a.day&&"number"==typeof a.night;function n(a,b,c){let d=a.onBeforeCompile,e=a.customProgramCacheKey.bind(a);a.onBeforeCompile=(b,e)=>{d.call(a,b,e),c(b)},a.customProgramCacheKey=()=>`${e()}|${b}`,a.needsUpdate=!0}let o=[["#include <common>","#include <common>\nuniform vec4 uLcVenueBox;\nvarying vec2 vLcVenueUv;"],["#include <project_vertex>",`#include <project_vertex>
	{
		vec4 lcVenueWorld = vec4( transformed, 1.0 );
		#ifdef USE_BATCHING
			lcVenueWorld = batchingMatrix * lcVenueWorld;
		#endif
		#ifdef USE_INSTANCING
			lcVenueWorld = instanceMatrix * lcVenueWorld;
		#endif
		lcVenueWorld = modelMatrix * lcVenueWorld;
		vLcVenueUv = ( lcVenueWorld.xz - uLcVenueBox.xy ) * uLcVenueBox.zw;
	}`]],p=[["#include <emissivemap_fragment>",`#include <emissivemap_fragment>
	#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
		totalEmissiveRadiance *= vColor.rgb;
	#endif`]];function q(a,b,c,d,e,f="255,255,255"){let g=1-Math.pow(1-e,1/8);a.lineJoin="round",a.lineCap="round",a.strokeStyle=`rgba(${f},${g.toFixed(4)})`;for(let e=0;e<8;e++)a.lineWidth=d+(c-d)*Math.pow(e/7,.7),a.stroke(b)}let r=a=>a<=.04045?a/12.92:Math.pow((a+.055)/1.055,2.4),s=a=>a<=.0031308?12.92*a:1.055*Math.pow(a,1/2.4)-.055;function t(a){let c=b.rB.clamp(6+1.5*a.heightM,9,34),d=Math.min(a.roadDistM,.45*a.heightM);return{x:a.x+a.towardX*d,z:a.z+a.towardZ*d,radiusM:c}}let u=a=>`${a>>16&255},${a>>8&255},${255&a}`,v=Float32Array.from({length:256},(a,b)=>r(b/255));function w(){if("u"<typeof document)return null;let a=document.createElement("canvas");a.width=a.height=64;let c=a.getContext("2d");if(!c)return null;let d=c.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,"rgba(255,255,255,1)"),d.addColorStop(.18,"rgba(255,250,235,0.8)"),d.addColorStop(.45,"rgba(255,240,215,0.22)"),d.addColorStop(1,"rgba(255,235,205,0)"),c.fillStyle=d,c.fillRect(0,0,64,64);let e=new b.Nk(a);return e.colorSpace=b.nj,e}a.s(["H",0,function(a,x,y,z={}){let A,B=new b.C9;B.name="VenueNightLighting";let C=[],D=z.mode??"floodlit",E=z.modelLamps??[],F=function(a,c,d,e,f,g,h=!1){if("u"<typeof document)return null;let i=c.samples,j=1/0,k=-1/0,l=1/0,n=-1/0;for(let a of i)j=Math.min(j,a.position.x),k=Math.max(k,a.position.x),l=Math.min(l,a.position.z),n=Math.max(n,a.position.z);j-=102,k+=102,l-=102,n+=102;let o=k-j,p=n-l,v=e/Math.max(o,p),w=Math.max(64,Math.round(o*v)),x=Math.max(64,Math.round(p*v)),y=a=>w/o*(a-j),z=a=>x/p*(a-l),A=w/o,B=()=>{let a=document.createElement("canvas");a.width=w,a.height=x;let b=a.getContext("2d",{willReadFrequently:!0});return b?(b.fillStyle="#000",b.fillRect(0,0,w,x),{c:a,ctx:b}):null},C=B(),D=B();if(!C||!D)return null;let E=c.totalLengthM,F=i.length,G=a=>i[Math.min(F-1,Math.floor((a%E+E)%E/E*F))],H=(a,b)=>{let c=new Path2D,d=b>=a?b-a:E-a+b,e=Math.max(2,Math.ceil(d/6));for(let b=0;b<=e;b++){let f=G(a+d*b/e).position;0===b?c.moveTo(y(f.x),z(f.z)):c.lineTo(y(f.x),z(f.z))}return c},I=new Path2D,J=0;if(i.forEach((a,b)=>{J+=a.width/2/F,0===b?I.moveTo(y(a.position.x),z(a.position.z)):I.lineTo(y(a.position.x),z(a.position.z))}),I.closePath(),"floodlit"===f){let a=2*(J+10)*A,b=2*(J+42)*A;q(C.ctx,I,a,b,.85)}let K=d.lamps??[],L=h?B():null;for(let[a,,b,,c,d]of(L?.ctx.drawImage(C.c,0,0),C.ctx.globalCompositeOperation="lighter",K)){let e=y(a+9*c),f=z(b+9*d),g=34*A,h=C.ctx.createRadialGradient(e,f,0,e,f,g);h.addColorStop(0,"rgba(255,255,255,0.34)"),h.addColorStop(.45,"rgba(255,255,255,0.2)"),h.addColorStop(1,"rgba(255,255,255,0)"),C.ctx.fillStyle=h,C.ctx.fillRect(e-g,f-g,2*g,2*g)}for(let a of g){if(a.pool<=0)continue;let b=t(a),c=y(b.x),d=z(b.z),e=b.radiusM*A;if(c+e<0||d+e<0||c-e>w||d-e>x)continue;let g="floodlit"===f?C.ctx:null;if(g){let b=g.createRadialGradient(c,d,0,c,d,e);b.addColorStop(0,`rgba(255,255,255,${(.34*a.pool).toFixed(3)})`),b.addColorStop(.45,`rgba(255,255,255,${(.2*a.pool).toFixed(3)})`),b.addColorStop(1,"rgba(255,255,255,0)"),g.fillStyle=b,g.fillRect(c-e,d-e,2*e,2*e)}}C.ctx.globalCompositeOperation="source-over";let M=Math.max(16,Math.round(w/4)),N=Math.max(16,Math.round(x/4)),O=function(a,c,d,e,f,g,h){let i=document.createElement("canvas");i.width=i.height=8;let j=i.getContext("2d",{willReadFrequently:!0});if(!j)return null;let k=new Float32Array(g*h*3),l=e/g*(f/h),n=new b.cE,o=new b.cE,p=new b.cE,q=new b.Es,t=new Map,u=!1;if(a.updateWorldMatrix(!0,!0),a.traverse(a=>{if(!a.isMesh||!a.visible)return;let b=Array.isArray(a.material)?a.material[0]:a.material,i=b?.userData?.nightEmissive;if(!m(i)||i.night<=0||!1===i.spill)return;let s=a.geometry.getAttribute("position");if(!s)return;let v=a.geometry.getIndex(),w=i.vertexColor?a.geometry.getAttribute("color"):null,x=[b.emissive.r,b.emissive.g,b.emissive.b];if(w)x=[1,1,1];else if(b.emissiveMap){let a=t.get(b.emissiveMap);void 0===a&&(a=function(a,b){let c=a.image;if(!c||a.isCompressedTexture||void 0!==c.data)return null;try{b.clearRect(0,0,8,8),b.drawImage(c,0,0,8,8);let a=b.getImageData(0,0,8,8).data,d=0,e=0,f=0;for(let b=0;b<a.length;b+=4)d+=r(a[b]/255),e+=r(a[b+1]/255),f+=r(a[b+2]/255);let g=a.length/4;return[d/g,e/g,f/g]}catch{return null}}(b.emissiveMap,j),t.set(b.emissiveMap,a));let c=a??[.15,.15,.15];x=[x[0]*c[0]*.35,x[1]*c[1]*.35,x[2]*c[2]*.35]}let y=Math.floor((v?v.count:s.count)/3),z=Math.max(1,Math.ceil(y/6e4)),A=i.night*z/l,B=a.matrixWorld;for(let a=0;a<y;a+=z){let b=v?v.getX(3*a):3*a,i=v?v.getX(3*a+1):3*a+1,j=v?v.getX(3*a+2):3*a+2;n.fromBufferAttribute(s,b).applyMatrix4(B),o.fromBufferAttribute(s,i).applyMatrix4(B),p.fromBufferAttribute(s,j).applyMatrix4(B);let l=Math.floor(((n.x+o.x+p.x)/3-c)/e*g),m=Math.floor(((n.z+o.z+p.z)/3-d)/f*h);if(l<0||m<0||l>=g||m>=h)continue;let r=.5*o.sub(n).cross(p.sub(n)).length();if(!(r>0))continue;let t=x[0],y=x[1],z=x[2];w&&(q.fromBufferAttribute(w,b),t=q.r,y=q.g,z=q.b);let C=(m*g+l)*3,D=r*A;k[C]+=t*D,k[C+1]+=y*D,k[C+2]+=z*D,u=!0}}),!u)return null;let v=Math.max(1,Math.round(10/Math.sqrt(l)*1.22-.5)),w=new Float32Array(k.length),x=(a,b,c)=>{let d=c?g:h,e=c?h:g,f=(c?1:g)*3,i=1/(2*v+1);for(let h=0;h<e;h++){let e=(c?h*g:h)*3;for(let c=0;c<3;c++){let g=0;for(let b=-v;b<=v;b++)b>=0&&b<d&&(g+=a[e+b*f+c]);for(let h=0;h<d;h++){b[e+h*f+c]=g*i;let j=h+v+1,k=h-v;j<d&&(g+=a[e+j*f+c]),k>=0&&(g-=a[e+k*f+c])}}}};for(let a=0;a<2;a++)x(k,w,!0),x(w,k,!1);let y=new ImageData(g,h);for(let a=0;a<g*h;a++){let b=k[3*a],c=k[3*a+1],d=k[3*a+2],e=Math.max(b,c,d),f=e>1e-6?.62*(1-Math.exp(-(42*e)))/e:0;y.data[4*a]=Math.round(255*s(Math.min(1,b*f))),y.data[4*a+1]=Math.round(255*s(Math.min(1,c*f))),y.data[4*a+2]=Math.round(255*s(Math.min(1,d*f))),y.data[4*a+3]=255}return y}(a,j,l,o,p,M,N);if(O){let a=document.createElement("canvas");a.width=M,a.height=N;let b=a.getContext("2d");b&&(b.putImageData(O,0,0),D.ctx.imageSmoothingEnabled=!0,D.ctx.imageSmoothingQuality="high",D.ctx.drawImage(a,0,0,w,x))}let P=h?B():null;if(P?.ctx.drawImage(D.c,0,0),"lamps"===f){for(let a of(D.ctx.globalCompositeOperation="lighter",g)){if(a.pool<=0)continue;let b=t(a),c=y(b.x),d=z(b.z),e=b.radiusM*A;if(c+e<0||d+e<0||c-e>w||d-e>x)continue;let f=u(a.color),g=D.ctx.createRadialGradient(c,d,0,c,d,e);g.addColorStop(0,`rgba(${f},${(.9*a.pool).toFixed(3)})`),g.addColorStop(.35,`rgba(${f},${(.55*.9*a.pool).toFixed(3)})`),g.addColorStop(.7,`rgba(${f},${(.16*.9*a.pool).toFixed(3)})`),g.addColorStop(1,`rgba(${f},0)`),D.ctx.fillStyle=g,D.ctx.fillRect(c-e,d-e,2*e,2*e)}D.ctx.globalCompositeOperation="source-over"}let Q=d.tunnels??[],R=(a,c)=>{for(let d of Q){if((d.s1>=d.s0?d.s1-d.s0:E-d.s0+d.s1)<16)continue;for(let[b,c]of(a.lineJoin="round",a.lineCap="butt",[[2,.45],[5,.7],[8,1]]))a.strokeStyle=`rgba(0,0,0,${c})`,a.lineWidth=2*(J+5)*A,a.stroke(H(d.s0+b,d.s1-b));c.lineCap="butt";let e=new b.Es(d.color).clone().convertLinearToSRGB(),f=`${Math.round(255*e.r)},${Math.round(255*e.g)},${Math.round(255*e.b)}`;q(c,H(d.s0-10,d.s1+10),2*(J+1)*A,2*(J+12)*A,.35,f),c.lineCap="butt",c.strokeStyle=`rgba(${f},0.85)`,c.lineWidth=2*(J+4)*A,c.stroke(H(d.s0,d.s1))}};R(C.ctx,D.ctx),L&&P&&R(L.ctx,P.ctx);let S=(a,b)=>{let c=a.getImageData(0,0,w,x).data,d=b.getImageData(0,0,w,x).data,e=new Uint8Array(w*x*4);for(let a=0;a<w*x;a++)e[4*a]=d[4*a],e[4*a+1]=d[4*a+1],e[4*a+2]=d[4*a+2],e[4*a+3]=c[4*a];return e},T=S(C.ctx,D.ctx),U=L&&P?S(L.ctx,P.ctx):void 0,V=new b.U7(T,w,x,b.W1,b.Zi);return V.colorSpace=b.nj,V.magFilter=b.VV,V.minFilter=b.Q4,V.generateMipmaps=!0,V.wrapS=V.wrapT=b.Jr,V.needsUpdate=!0,{texture:V,box:new b.$i(j,l,1/o,1/p),data:T,w,h:x,noPools:U,withPools:U?T:void 0}}(a,x,y,z.mapSize??2048,D,E,!0===z.poolsSwitchable),G=!0,H={uLcVenueMap:{value:F?.texture??null},uLcVenueBox:{value:F?.box??new b.$i(0,0,1,1)},uLcVenueNight:{value:0},uLcVenueFlood:{value:+("floodlit"===D)},uLcVenueAccent:{value:"lamps"===D?6:1.5},uLcPoolOff:{value:Array.from({length:6},()=>new b.$i(0,0,1,0))},uLcPoolCol:{value:Array.from({length:6},()=>new b.cE(1,1,1))}},I=!0===z.poolHandoff&&null!==F;F&&C.push(F.texture);let J=[["#include <common>","#include <common>\nuniform sampler2D uLcVenueMap;\nuniform float uLcVenueNight;\nuniform float uLcVenueFlood;\nuniform float uLcVenueAccent;\nvarying vec2 vLcVenueUv;"],["#include <lights_fragment_begin>",`
	// by day (uLcVenueNight 0) nothing below reads the map: the key stays 1 and the accent and spill add 0
	vec4 lcVenue = ${(0,f.h)("asphalt")?"uLcVenueNight > 0.0 ? texture2D( uLcVenueMap, vLcVenueUv ) : vec4( 0.0 )":"texture2D( uLcVenueMap, vLcVenueUv )"};
	// off the map: the open country, in moonlight
	float lcVenueIn = step( 0.0, vLcVenueUv.x ) * step( vLcVenueUv.x, 1.0 ) * step( 0.0, vLcVenueUv.y ) * step( vLcVenueUv.y, 1.0 );
	// (a moonlit circuit with lamps keeps its key light as it is: uLcVenueFlood 0)
	vec3 lcVenueKey = mix( vec3( 1.0 ), max( vec3( lcVenue.a * lcVenueIn ), ${l} ), uLcVenueNight * uLcVenueFlood );
${(0,g.f)(c.Y.lights_fragment_begin,[["getSunLightInfo( sunLight, directLight );","getSunLightInfo( sunLight, directLight );\n		directLight.color *= lcVenueKey;"]],"venue night key")}`],["#include <lights_fragment_end>",`
	#if defined( RE_IndirectDiffuse )
		irradiance += lcVenue.rgb * ( lcVenueIn * uLcVenueAccent * uLcVenueNight );
		// Stadium floodlights shine from masts on both sides of the circuit: keep the floodlit road corridor evenly
		// lit even where a tall building or grandstand roof blocks the single directional key light.
		irradiance += vec3( 0.55, 0.58, 0.66 ) * ( lcVenue.a * lcVenueIn * uLcVenueNight * uLcVenueFlood );
	#endif
#include <lights_fragment_end>`]],K=new Set,L=[],M=a=>{if(!a.isMeshStandardMaterial||K.has(a))return;K.add(a);let b=a.userData.nightEmissive,c=m(b)?b:null;c&&(L.push({mat:a,spec:c}),c.vertexColor&&a.emissive.setRGB(1,1,1)),(F||c?.vertexColor)&&(n(a,`venue-night-v2${c?.vertexColor?"-vc":""}${F?"":"-nomap"}`,a=>{F&&(Object.assign(a.uniforms,H),a.vertexShader=(0,g.f)(a.vertexShader,o,"venue night"),a.fragmentShader=(0,g.f)(a.fragmentShader,J,"venue night")),c?.vertexColor&&(a.fragmentShader=(0,g.f)(a.fragmentShader,p,"venue night emissive"))}),(0,e.j)("venue-night",a,{map:H.uLcVenueMap,box:H.uLcVenueBox,night:H.uLcVenueNight,flood:H.uLcVenueFlood,accent:H.uLcVenueAccent,moonlightFloor:k,vertexColorEmissive:c?.vertexColor===!0}))},N=b=>{if(b===a||b.visible||b.parent?.isLOD){if(b.isMesh)for(let a of Array.isArray(b.material)?b.material:[b.material])M(a);for(let a of b.children)N(a)}};N(a);let O=[],P=(a,c,e)=>{if(void 0===A&&(A=function(){if("u"<typeof document)return null;let a=document.createElement("canvas");a.width=256,a.height=64;let c=a.getContext("2d");if(!c)return null;c.save(),c.scale(4,1);let d=c.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,"rgba(255,255,255,0.55)"),d.addColorStop(.35,"rgba(255,250,240,0.18)"),d.addColorStop(1,"rgba(255,245,230,0)"),c.fillStyle=d,c.fillRect(0,0,64,64),c.restore();let e=c.createLinearGradient(0,0,256,0);for(let[a,b]of(e.addColorStop(0,"rgba(220,235,255,0)"),e.addColorStop(.5,`rgba(235,242,255,${h.h.streakStrength.toFixed(3)})`),e.addColorStop(1,"rgba(220,235,255,0)"),c.fillStyle=e,[[1.5,1],[4,.35]]))c.globalAlpha=b,c.fillRect(0,32-a,256,2*a);c.globalAlpha=1;let f=new b.Nk(a);return f.colorSpace=b.nj,f}())&&C.push(A),!A)return;let f=(0,d.N)(new b.Nj({map:A,color:c,size:e*h.h.glareScale,sizeAttenuation:!0,transparent:!0,opacity:0,blending:b.tq,depthWrite:!1,fog:!0}));f.name="VenueLampGlare";let g=new b.sy(a,f);g.frustumCulled=!1,g.matrixAutoUpdate=!1,g.renderOrder=4,g.name="VenueLampGlare",B.add(g),O.push(f),C.push(f)},Q=[],R=y.lamps??[],S=null,T=null;if(R.length){let a=new b.o1(.11,.17,1,6,1,!0);a.translate(0,.5,0);let c=new b.aV({color:3816772,roughness:.6,metalness:.4});c.name="Venue_Mast",M(c);let e=new b.YJ(a,c,R.length),f=new b.kG(1.9,.5,.16);(S=new b.aV({color:1776672,roughness:.5,emissive:0xfff4e2,emissiveIntensity:.25})).name="Venue_Lamp";let g=new b.YJ(f,S,R.length),h=new Float32Array(3*R.length),i=new b.nd,j=new b.as,k=new b.cE,l=new b.cE,m=new b.FS(0,0,0,"YXZ");for(let a of(R.forEach(([a,c,d,f,n,o],p)=>{i.compose(k.set(a,c,d),j.identity(),l.set(1,f,1)),e.setMatrixAt(p,i),m.set(.56,Math.atan2(n,o),0),j.setFromEuler(m),k.set(a+.25*n,c+f,d+.25*o),i.compose(k,j,l.set(1,1,1)),g.setMatrixAt(p,i),h.set([k.x+.2*n,k.y-.1,k.z+.2*o],3*p),Q.push({x:k.x+.2*n,y:k.y-.1,z:k.z+.2*o,color:new b.Es(0xfff4e2).multiplyScalar(90),radiusM:.9})}),[e,g]))a.instanceMatrix.needsUpdate=!0,a.castShadow=!1,a.receiveShadow=!1,a.frustumCulled=!1,a.matrixAutoUpdate=!1,B.add(a);let n=new b.ld;n.setAttribute("position",new b.f5(h,3));let o=w();T=(0,d.N)(new b.Nj({map:o,color:0xfff4e2,size:5.5,sizeAttenuation:!0,transparent:!0,opacity:0,blending:b.tq,depthWrite:!1,fog:!1}));let p=new b.sy(n,T);p.frustumCulled=!1,p.matrixAutoUpdate=!1,p.renderOrder=3,B.add(p),P(n,0xfff4e2,5.5),C.push(a,c,f,S,n,T),o&&C.push(o)}for(let a of E)a.pool<=0||Q.push({x:a.x+.3*a.towardX,y:a.y-.35,z:a.z+.3*a.towardZ,color:new b.Es(a.color).multiplyScalar(30*a.pool),radiusM:.35});let U=[],V=E.some(a=>a.glowSizeM>0)?w():null;V&&C.push(V);let W=new Map;for(let a of E){if(a.glowSizeM<=0)continue;let b=`${a.glowSizeM}|${a.color}`,c=W.get(b);c?c.push(a):W.set(b,[a])}for(let a of W.values()){let c=new Float32Array(3*a.length);a.forEach((a,b)=>c.set([a.x+.3*a.towardX,a.y-.35,a.z+.3*a.towardZ],3*b));let e=new b.ld;e.setAttribute("position",new b.f5(c,3));let f=(0,d.N)(new b.Nj({map:V,color:a[0].color,size:a[0].glowSizeM,sizeAttenuation:!0,transparent:!0,opacity:0,blending:b.tq,depthWrite:!1,fog:!1})),g=new b.sy(e,f);g.frustumCulled=!1,g.matrixAutoUpdate=!1,g.renderOrder=3,g.name="VenueLampGlow",B.add(g),P(e,a[0].color,a[0].glowSizeM),U.push(f),C.push(e,f)}let X=[],Y=new b.cE,Z=new b.cE;if("floodlit"===D){let a=new b.Es(i.keyColor),c=i.keyIntensity*Math.sin(b.rB.degToRad(i.keyElevationDeg));for(let[b,d,e,f,g,h]of y.lamps??[])Y.set(b,d+f,e),Z.set(b+9*g,d,e+9*h),X.push(j(Y,Z,34,a,.34*c));for(let b of E){if(b.pool<=0)continue;let d=t(b);Y.set(b.x,b.y,b.z),Z.set(d.x,b.y-b.heightM,d.z),X.push(j(Y,Z,d.radiusM,a,.34*b.pool*c,b.pool))}}else for(let a of E){if(a.pool<=0)continue;let c=t(a);Y.set(a.x+.3*a.towardX,a.y-.35,a.z+.3*a.towardZ),Z.set(c.x,a.y-a.heightM,c.z);let d=r(.9*a.pool),e=new b.Es(a.color),f=e.clone().convertLinearToSRGB();X.push(j(Y,Z,c.radiusM,e,6*d,a.pool,[f.r,f.g,f.b]))}let $=-1,_=.55,aa=()=>{let a=Math.max(0,$);for(let{mat:b,spec:c}of(H.uLcVenueNight.value=a,L))b.emissiveIntensity=c.day+(c.night-c.day)*a;for(let b of(S&&(S.emissiveIntensity=.25+8.75*a),T&&(T.opacity=_*a,T.visible=a>.02),U))b.opacity=_*a,b.visible=a>.02;for(let b of O)b.opacity=h.h.glareStrength*a,b.visible=a>.02},ab={group:B,look:i,mode:D,wetLamps:Q,lampLights:X,setLampPools(a){F?.noPools&&F.withPools&&a!==G&&(G=a,a||F.fillPools||(F.fillPools=function(a,b){let c=a.slice(),d=new Int16Array(65536).fill(-1);for(let e=0;e<c.length;e++){let f=a[e],g=b[e];if(f===g)continue;if((3&e)==3){c[e]=Math.round(f+(g-f)*.6);continue}let h=f<<8|g,i=d[h];if(i<0){let a=v[f];i=d[h]=Math.round(255*s(a+(v[g]-a)*.6))}c[e]=i}return c}(F.noPools,F.withPools)),F.data=a?F.withPools:F.fillPools,F.texture.image.data=F.data,F.texture.needsUpdate=!0)},setPoolHandoff(a){for(let b=0;b<6;b++){let c=a[b],d=H.uLcPoolOff.value[b];if(!c||c.weight<=0){d.w=0;continue}let e=c.light.pool;d.set(e.x,e.z,Math.max(1,e.radiusM),e.weight*c.weight),H.uLcPoolCol.value[b].set(e.srgb[0],e.srgb[1],e.srgb[2])}},lightAt(a,c,d,e=!1){let f=Math.max(0,$);if(!F||"lamps"!==D||f<=0)return d.setRGB(0,0,0);let{w:g,h,box:i}=F,j=e?F.withPools??F.data:F.data,k=(a-i.x)*i.z*g-.5,l=(c-i.y)*i.w*h-.5;if(k<-1||l<-1||k>g||l>h)return d.setRGB(0,0,0);let m=Math.max(0,Math.min(g-1,Math.floor(k))),n=Math.max(0,Math.min(h-1,Math.floor(l))),o=Math.min(g-1,m+1),p=Math.min(h-1,n+1),q=b.rB.clamp(k-m,0,1),r=b.rB.clamp(l-n,0,1),s=H.uLcVenueAccent.value*f,t=a=>{let b=v[j[(n*g+m)*4+a]],c=v[j[(n*g+o)*4+a]],d=v[j[(p*g+m)*4+a]];return((b+(c-b)*q)*(1-r)+(d+(v[j[(p*g+o)*4+a]]-d)*q)*r)*s};for(let b of(d.setRGB(t(0),t(1),t(2)),I&&!e?H.uLcPoolOff.value:[])){if(b.w<=0)continue;let e=Math.min(1,Math.hypot(a-b.x,c-b.y)/b.z);if(e>=1)continue;let f=b.w*(e<.35?.9+-(e/.35*.405):e<.7?.495+-((e-.35)/.35*.351):.144*(1-(e-.7)/.3)),g=H.uLcPoolCol.value[H.uLcPoolOff.value.indexOf(b)];d.r=Math.max(0,d.r-s*(g.x*f)**2.2),d.g=Math.max(0,d.g-s*(g.y*f)**2.2),d.b=Math.max(0,d.b-s*(g.z*f)**2.2)}return d},setNight(a){let c=b.rB.clamp(a,0,1);.004>Math.abs(c-$)||($=c,aa())},setQuality(a){let b="high"===a?.55:1;b!==_&&(_=b,aa())},dispose(){for(let a of(B.removeFromParent(),C))a.dispose()}};return ab.setNight(0),ab},"c",0,n,"i",0,.6,"z",0,6])},328680,a=>{var b=a.i(190072);let c={uWetLampPos:{value:Array.from({length:8},()=>new b.$i)},uWetLampColor:{value:Array.from({length:8},()=>new b.cE)},uWetLampDir:{value:Array.from({length:8},()=>new b.$i(0,0,1,-2))},uWetLampCount:{value:0}},d=[],e=[],f=new b.cE,g={uWetBeamPos:{value:Array.from({length:4},()=>new b.$i)},uWetBeamDir:{value:Array.from({length:4},()=>new b.$i(0,0,1,1))},uWetBeamCount:{value:0}},h=[],i=[];a.s(["C",0,g,"I",0,8,"J",0,function(a,g,h,i,j){d.length=0;let k=Math.min(8,Math.max(0,Math.floor(i)));if(j&&k>0){for(let c=0;c<g;c++){let g=a[c],i=g.pos.distanceTo(h);if(i>140)continue;let j=Math.max(g.color.r,g.color.g,g.color.b);if(g.dir){let a=f.subVectors(h,g.pos).normalize().dot(g.dir);j*=b.rB.smoothstep(a,.2,.8)}j>0&&(e[c]=j/Math.max(4,i*i),d.push(c))}d.sort((a,b)=>e[b]-e[a])}let l=Math.min(k,d.length);for(let b=0;b<l;b++){let e=a[d[b]];c.uWetLampPos.value[b].set(e.pos.x,e.pos.y,e.pos.z,Math.max(.02,e.radiusM)),c.uWetLampColor.value[b].set(e.color.r,e.color.g,e.color.b),e.dir?c.uWetLampDir.value[b].set(e.dir.x,e.dir.y,e.dir.z,e.coneCos):c.uWetLampDir.value[b].set(0,0,1,-2)}return c.uWetLampCount.value=l,l},"K",0,4,"L",0,{low:0,medium:0,high:4,ultra:4},"M",0,{low:2,medium:4,high:8,ultra:8},"T",0,function(a,c,d,e,j,k=1){h.length=0;let l=Math.min(4,Math.max(0,Math.floor(e)));if(j&&l>0){for(let b=0;b<c;b++){let c=a[b];if(!(c.intensity>0))continue;let e=c.pos.distanceTo(d);e<=120&&(i[b]=e,h.push(b))}h.sort((a,b)=>i[a]-i[b])}let m=0;for(let c=0;c<h.length&&m<l;c++){let e=a[h[c]],i=f.subVectors(d,e.pos).normalize().dot(e.dir),j=k*e.intensity*(1-b.rB.smoothstep(i,.2,.8));j>0&&(g.uWetBeamPos.value[m].set(e.pos.x,e.pos.y,e.pos.z,j),g.uWetBeamDir.value[m].set(e.dir.x,e.dir.y,e.dir.z,Math.max(1,e.range)),m++)}for(let a=m;a<4;a++)g.uWetBeamPos.value[a].w=0;return g.uWetBeamCount.value=m,m},"W",0,c,"j",0,function(){return{pos:new b.cE,color:new b.Es,radiusM:.1,dir:null,coneCos:-2}}])}]);})()