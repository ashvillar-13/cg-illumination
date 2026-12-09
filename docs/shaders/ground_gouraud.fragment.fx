#version 300 es
precision mediump float;

// Input
in vec2 model_uv;
in vec3 diffuse_illum;
in vec3 specular_illum;

// Uniforms
// material
uniform vec3 mat_color;
uniform vec3 mat_specular;
uniform sampler2D mat_texture;

// light from environment
uniform vec3 ambient;

// Output
out vec4 FragColor;

void main() {
    // calculate material color using color and texture
    vec3 model_color = mat_color *
                       texture(mat_texture, model_uv).rgb;

    // combine ambient, diffuse, and specular illumination
    vec3 final_color = (ambient + diffuse_illum) * model_color
                     + specular_illum * mat_specular;

    FragColor = vec4(final_color, 1.0); // set the final fragment color
}
