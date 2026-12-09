#version 300 es
precision highp float;

// Attributes
in vec3 position;
in vec2 uv;

// Uniforms
// projection 3D to 2D
uniform mat4 world;
uniform mat4 view;
uniform mat4 projection;
// height displacement
uniform vec2 ground_size;
uniform float height_scalar;
uniform sampler2D heightmap;
// material
uniform vec2 texture_scale;

// Output
out vec3 model_position;
out vec3 model_normal;
out vec2 model_uv;

float displacement(vec2 coord) {
    return 2.0 * height_scalar * (texture(heightmap, coord).r - 0.5);
}

void main() {
    vec4 world_pos = world * vec4(position, 1.0);
    
    float step_size = 0.02; 
    float h = displacement(uv);
    float h_right = displacement(uv + vec2(step_size, 0.0));
    float h_above = displacement(uv + vec2(0.0, step_size));
    
    vec3 to_right = vec3(step_size * ground_size.x, h_right - h, 0.0);
    vec3 to_above = vec3(0.0, h_above - h, step_size * ground_size.y);

    world_pos.y += h;
    model_position = world_pos.xyz;
    model_normal = normalize(cross(to_above, to_right));
    model_uv = uv * texture_scale;
    
    gl_Position = projection * view * world_pos;
}
