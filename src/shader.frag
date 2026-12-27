#version 330 core

in vec2 fragTexCoord;
in vec4 fragColor;

out vec4 finalColor;

uniform sampler2D texture0;
uniform vec4 colDiffuse;

uniform vec2 dims;
uniform float radius;
uniform float border_size;
uniform vec4 border_color;

float sd_box(vec2 p, vec2 b)
{
  vec2 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}

float sd_rounded_box(vec2 p, vec2 b, float r)
{
  r = clamp(r, 0, min(b.x, b.y));
  return sd_box(p, b - r) - r;
}

float coverage(float d)
{
  return clamp(0.5 - d, 0, 1);
}

void main()
{
  vec2 p = (fragTexCoord - vec2(0.5, 0.5)) * dims;
  float rounded_box = sd_rounded_box(p, dims * 0.5, radius);
  vec4 texelColor = texture(texture0, fragTexCoord);
  vec4 inner_color = texelColor * colDiffuse * fragColor;
  vec4 inner_color_premultiplied = vec4(inner_color.rgb * inner_color.a, inner_color.a);
  vec4 border_color_premultiplied = vec4(border_color.rgb * border_color.a, border_color.a);
  vec4 shape_color = mix(
      border_color_premultiplied,
      inner_color_premultiplied,
      coverage(rounded_box + border_size)
    );
  finalColor = vec4(shape_color.rgb, shape_color.a * coverage(rounded_box));
  finalColor = vec4(finalColor.rgb / finalColor.a, finalColor.a);
}
