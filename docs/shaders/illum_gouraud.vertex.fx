#version 300 es
precision highp float;

// Attributes
in vec3 position;
in vec3 normal;
in vec2 uv;

// Uniforms
// projection 3D to 2D
uniform mat4 world;
uniform mat4 view;
uniform mat4 projection;

// material
uniform vec2 texture_scale;
uniform float mat_shininess;

// camera
uniform vec3 camera_position;

// lights
uniform int num_lights;
uniform vec3 light_positions[8];
uniform vec3 light_colors[8];

// Output
out vec2 model_uv;
out vec3 diffuse_illum;
out vec3 specular_illum;

void main() {
    
    vec4 world_pos = world * vec4(position, 1.0);
    mat3 normal_matrix = transpose(inverse(mat3(world)));
    vec3 N = normalize(normal_matrix * normal);
    vec3 V = normalize(camera_position - world_pos.xyz);
    diffuse_illum = vec3(0.0);
    specular_illum = vec3(0.0);

    for (int i = 0; i < num_lights && i < 8; i++) {
        vec3 L = normalize(light_positions[i] - world_pos.xyz);
        float diffuse = max(dot(N, L), 0.0);
        diffuse_illum += light_colors[i] * diffuse;
        if (diffuse > 0.0) {
            vec3 R = reflect(-L, N);
            specular_illum += light_colors[i] * pow(max(dot(R, V), 0.0), mat_shininess);
        }
    }

    model_uv = uv * texture_scale;
    gl_Position = projection * view * world_pos;
}
