#version 300 es
precision mediump float;

// Input
in vec3 model_position;
in vec3 model_normal;
in vec2 model_uv;

// Uniforms
// material
uniform vec3 mat_color;
uniform vec3 mat_specular;
uniform float mat_shininess;
uniform sampler2D mat_texture;
// camera
uniform vec3 camera_position;
// lights
uniform vec3 ambient; // Ia
uniform int num_lights;
uniform vec3 light_positions[8];
uniform vec3 light_colors[8]; // Ip

// Output
out vec4 FragColor;

void main() {
    vec3 material = mat_color * texture(mat_texture, model_uv).rgb;
    vec3 N = normalize(model_normal);                       // surface direction
    vec3 V = normalize(camera_position - model_position);   // toward camera

    vec3 color = ambient * material;
    for (int i = 0; i < num_lights && i < 8; i++) {
        vec3 L = normalize(light_positions[i] - model_position); // toward light
        vec3 R = reflect(-L, N);                                 // reflected light
        float diffuse = max(dot(N, L), 0.0);
        float specular = pow(max(dot(R, V), 0.0), mat_shininess);

        color += light_colors[i] * diffuse * material;
        color += light_colors[i] * specular * mat_specular;
    }
    FragColor = vec4(min(color, vec3(1.0)), 1.0);
}
