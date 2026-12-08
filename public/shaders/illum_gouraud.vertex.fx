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
    // Transform vertex position into world space
    vec4 world_pos = world * vec4(position, 1.0);

    // Transform normal into world space
    mat3 normal_matrix = transpose(inverse(mat3(world)));
    vec3 N = normalize(normal_matrix * normal);

    // Initialize diffuse and specular illumination
    diffuse_illum = vec3(0.0);
    specular_illum = vec3(0.0);

    // Only use the first point light
    if (num_lights > 0) {
        // Direction from vertex to light
        vec3 L = normalize(light_positions[0] - world_pos.xyz);

        // Direction from vertex to camera
        vec3 V = normalize(camera_position - world_pos.xyz);

        // Calculate diffuse illumination
        float diffuse = max(dot(N, L), 0.0);
        diffuse_illum = light_colors[0] * diffuse;

        // Calculate specular illumination
        if (diffuse > 0.0) {
            vec3 R = reflect(-L, N);

            float specular = pow(
                max(dot(R, V), 0.0),
                mat_shininess
            );

            specular_illum = light_colors[0] * specular;
        }
    }

    model_uv = uv * texture_scale; // Pass texture coordinates to fragment shader

    gl_Position = projection * view * world_pos; // Project vertex onto screen
}
