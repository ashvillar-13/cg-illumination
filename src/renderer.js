import { Scene } from '@babylonjs/core/scene';
import { UniversalCamera } from '@babylonjs/core/Cameras/universalCamera';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { RawTexture } from '@babylonjs/core/Materials/Textures/rawTexture';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector2, Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Mesh } from '@babylonjs/core/Meshes/mesh'; // added Babylon.js object required
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData'; // added Babylon.js object required

const BASE_URL = import.meta.env.BASE_URL || '/';

class Renderer {
    constructor(canvas, engine, material_callback, ground_mesh_callback) {
        this.canvas = canvas;
        this.engine = engine;
        this.scenes = [
            {
                scene: new Scene(this.engine),
                background_color: new Color4(0.1, 0.1, 0.1, 1.0),
                materials: null,
                ground_subdivisions: [50, 50],
                ground_mesh: null,
                camera: null,
                ambient: new Color3(0.2, 0.2, 0.2),
                lights: [],
                models: []
            },
            {
                scene: new Scene(this.engine),
                background_color: new Color4(0.85, 0.45, 0.25, 1.0),
                materials: null,
                ground_subdivisions: [50, 50],
                ground_mesh: null,
                camera: null,
                ambient: new Color3(0.25, 0.18, 0.15),
                lights: [],
                models: []
            },
            
            {
                scene: new Scene(this.engine),
                background_color: new Color4(0.02, 0.03, 0.10, 1.0),
                materials: null,
                ground_subdivisions: [50, 50],
                ground_mesh: null,
                camera: null,
                ambient: new Color3(0.15, 0.17, 0.25),
                lights: [],
                models: []
            }

        ];
        this.active_scene = 0; // tells us which scene is currently displayed
        this.active_light = 0; // tells us which light the user selected
        this.shading_alg = 'gouraud';

        // listens for keyboard input to move the selected light (moveLight() method)
        // aka: whenever user presses a key
        window.addEventListener('keydown', (event) => {
            this.moveLight(event);
        });

        this.scenes.forEach((scene, idx) => {
            scene.materials = material_callback(scene.scene);
            scene.ground_mesh = ground_mesh_callback(scene.scene, scene.ground_subdivisions);
            this['createScene' + idx](idx);
        });
    }


    // Added method: Create a custom hexagonal prism made up of 20 triangles:
    createHexagonalPrism(scene) {
        let positions = [];
        let indices = [];
        let normals = []; // stores the indices of the vertices that form each triangle
        let uvs = []; // stores the normal vectors used to calculate illumination

        // defines the dimensions of the hexagonal prism
        let sides = 6;
        let radius = 0.6;
        let height = 1.2;

        // create the bottom and top vertices of the prism
        for (let i = 0; i < sides; i++) {
            let angle = 2 * Math.PI * i / sides; // calculates the angle of the current vertex in radians. Divide full circle into 6 sides

            // calculates the x and z coordinates using the radius
            let x = radius * Math.cos(angle); 
            let z = radius * Math.sin(angle);

            positions.push(x, 0, z); // creates a BOTTOM vertex at y = 0
            uvs.push(i / sides, 0); // assigns texture coordinates to BOTTOM vertex

            positions.push(x, height, z); // creates a TOP vertex directly above the bottom vertex
            uvs.push(i / sides, 1); // assigns texture coordinates to TOP vertex 
        }

        // create two triangles for each side (connect the top and bottom vertices to create the side faces)
        for (let i = 0; i < sides; i++) {
            let next = (i + 1) % sides;

            let bottom = i * 2;
            let top = bottom + 1;

            let nextBottom = next * 2;
            let nextTop = nextBottom + 1;

            indices.push(bottom, nextBottom, top);
            indices.push(top, nextBottom, nextTop);
        }

        // create the top and bottom faces of the prism (each hexagonal face requires 4 triangles)
        for (let i = 1; i < sides - 1; i++) {
            indices.push(0, (i + 1) * 2, i * 2); // connect vertices to create a bottom triangle

            indices.push(1, i * 2 + 1, (i + 1) * 2 + 1); // connect vertices to create a top triangle
        }

        // calculate normal vectors using the vertex positions & triangle indices for illumination
        VertexData.ComputeNormals(
            positions, indices, normals,
            { useRightHandedSystem: true }
        );

        let vertexData = new VertexData(); // store the model's vertex data
        vertexData.positions = positions;
        vertexData.indices = indices;
        vertexData.normals = normals;
        vertexData.uvs = uvs;

        let prism = new Mesh('hexagonalPrism', scene); // create a new mesh for hexagonal prism
        vertexData.applyToMesh(prism); // apply the vertex data to create the 3D shape

        // give each face its own normal vector for flat surfaces (so it doesn't appear rounded)
        prism.convertToFlatShadedMesh();

        return prism; // complet4ed hexagonal prism
    }

    createScene0(scene_idx) {
        let current_scene = this.scenes[scene_idx];
        let scene = current_scene.scene;
        let materials = current_scene.materials;
        let ground_mesh = current_scene.ground_mesh;

        // Set scene-wide / environment values
        scene.clearColor = current_scene.background_color;
        scene.ambientColor = current_scene.ambient;
        scene.useRightHandedSystem = true;

        // Create camera
        current_scene.camera = new UniversalCamera('camera', new Vector3(0.0, 1.8, 10.0), scene);
        current_scene.camera.setTarget(new Vector3(0.0, 1.8, 0.0));
        current_scene.camera.upVector = new Vector3(0.0, 1.0, 0.0);
        current_scene.camera.attachControl(this.canvas, true);
        current_scene.camera.fov = 35.0 * (Math.PI / 180);
        current_scene.camera.minZ = 0.1;
        current_scene.camera.maxZ = 100.0;

        // Create point light sources
        let light0 = new PointLight('light0', new Vector3(1.0, 1.0, 5.0), scene);
        light0.diffuse = new Color3(1.0, 1.0, 1.0);
        light0.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light0);

        let light1 = new PointLight('light1', new Vector3(0.0, 3.0, 0.0), scene);
        light1.diffuse = new Color3(1.0, 1.0, 1.0);
        light1.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light1);

        // Create ground mesh
        let white_texture = RawTexture.CreateRGBTexture(new Uint8Array([255, 255, 255]), 1, 1, scene);
        let ground_heightmap = new Texture(BASE_URL + 'heightmaps/default.png', scene);
        ground_mesh.scaling = new Vector3(20.0, 1.0, 20.0);
        ground_mesh.metadata = {
            mat_color: new Color3(0.10, 0.65, 0.15),
            mat_texture: white_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0),
            height_scalar: 1.0,
            heightmap: ground_heightmap
        }
        ground_mesh.material = materials['ground_' + this.shading_alg];
        
        // Create other models
        let sphere = CreateSphere('sphere', {segments: 32}, scene);
        sphere.position = new Vector3(1.0, 0.5, 3.0);
        sphere.metadata = {
            mat_color: new Color3(0.10, 0.35, 0.88),
            mat_texture: white_texture,
            mat_specular: new Color3(0.8, 0.8, 0.8),
            mat_shininess: 16,
            texture_scale: new Vector2(1.0, 1.0)
        }
        sphere.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(sphere);

        let box = CreateBox('box', {width: 2, height: 1, depth: 1}, scene);
        box.position = new Vector3(-1.0, 0.5, 2.0);
        box.metadata = {
            mat_color: new Color3(0.75, 0.15, 0.05),
            mat_texture: white_texture,
            mat_specular: new Color3(0.4, 0.4, 0.4),
            mat_shininess: 4,
            texture_scale: new Vector2(1.0, 1.0)
        }
        box.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(box);

        // Create the custom hexagonal prism:
        let prism = this.createHexagonalPrism(scene);

        prism.position = new Vector3(0.0, 0.0, 0.0);

        // defines the material properties used for illumination 
        prism.metadata = {
            mat_color: new Color3(0.85, 0.65, 0.10), // color: gold
            mat_texture: white_texture,
            mat_specular: new Color3(0.5, 0.5, 0.5),
            mat_shininess: 16,
            texture_scale: new Vector2(1.0, 1.0)
        };

        prism.material = materials['illum_' + this.shading_alg]; // apply the material based on the selected shading algorithm

        current_scene.models.push(prism); // add the prism to the list of models in current scene 


        // Animation function - called before each frame gets rendered
        scene.onBeforeRenderObservable.add(() => {
            // update models and lights here (if needed)
            // ...

            // update uniforms in shader programs
            this.updateShaderUniforms(scene_idx, materials['illum_' + this.shading_alg]);
            this.updateShaderUniforms(scene_idx, materials['ground_' + this.shading_alg]);
        });

        let squares = 16;
        let board = new Uint8Array(squares * squares * 3);
        for (let row = 0; row < squares; row++) {
            for (let col = 0; col < squares; col++) {
                let shade = (row + col) % 2 === 0 ? 255 : 40;
                let start = (row * squares + col) * 3;
                board.fill(shade, start, start + 3);
            }
        }
        ground_mesh.metadata.mat_texture = RawTexture.CreateRGBTexture(
            board, squares, squares, scene, false, false, Texture.NEAREST_SAMPLINGMODE);
        ground_mesh.metadata.mat_color = new Color3(0.9, 0.9, 0.9);
        ground_mesh.metadata.texture_scale = new Vector2(1.0, 1.0);
        ground_mesh.metadata.height_scalar = 0.0;
        [[-4.0, -2.0], [3.5, -1.0], [1.5, -5.0]].forEach(([x, z], i) => {
            this.addModel(scene_idx, this.createHexagonalPrism(scene),
                new Vector3(x, 0.0, z), new Vector3(0.35, 1.2, 0.35),
                new Color3(0.45, 0.28, 0.12), white_texture);
            this.addModel(scene_idx, CreateSphere('leaves' + i, {segments: 24}, scene),
                new Vector3(x, 2.0, z), new Vector3(1.4, 1.6, 1.4),
                new Color3(0.15, 0.6, 0.2), white_texture);
        });
    }

    setupScene(scene_idx, light_position, light_color, ground_color) {
        let current_scene = this.scenes[scene_idx];
        let scene = current_scene.scene;
        let materials = current_scene.materials;
        let ground_mesh = current_scene.ground_mesh;

        scene.clearColor = current_scene.background_color;
        scene.ambientColor = current_scene.ambient;
        scene.useRightHandedSystem = true;

        current_scene.camera = new UniversalCamera('camera', new Vector3(0.0, 1.8, 10.0), scene);
        current_scene.camera.setTarget(new Vector3(0.0, 1.8, 0.0));
        current_scene.camera.upVector = new Vector3(0.0, 1.0, 0.0);
        current_scene.camera.attachControl(this.canvas, true);
        current_scene.camera.fov = 35.0 * (Math.PI / 180);
        current_scene.camera.minZ = 0.1;
        current_scene.camera.maxZ = 100.0;

        let light = new PointLight('light0', light_position, scene);
        light.diffuse = light_color;
        light.specular = light_color;
        current_scene.lights.push(light);
        let light_two = new PointLight('light1', new Vector3(0.0, 3.0, 0.0), scene);
        light_two.diffuse = new Color3(0.5, 0.5, 0.5);
        light_two.specular = new Color3(0.5, 0.5, 0.5);
        current_scene.lights.push(light_two);

        ground_mesh.scaling = new Vector3(20.0, 1.0, 20.0);
        ground_mesh.metadata = {
            mat_color: ground_color,
            mat_texture: RawTexture.CreateRGBTexture(new Uint8Array([255, 255, 255]), 1, 1, scene),
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0),
            height_scalar: 1.0,
            heightmap: new Texture(BASE_URL + 'heightmaps/default.png', scene)
        };
        ground_mesh.material = materials['ground_' + this.shading_alg];

        scene.onBeforeRenderObservable.add(() => {
            this.updateShaderUniforms(scene_idx, materials['illum_' + this.shading_alg]);
            this.updateShaderUniforms(scene_idx, materials['ground_' + this.shading_alg]);
        });
    }

    // 2x2 checkerboard made in code, so no image files are needed
    checkerTexture(scene, a, b) {
        let data = new Uint8Array([...a, ...b, ...b, ...a]);
        return RawTexture.CreateRGBTexture(data, 2, 2, scene, false, false, Texture.NEAREST_SAMPLINGMODE);
    }

    addModel(scene_idx, mesh, position, scaling, color, texture) {
        let current_scene = this.scenes[scene_idx];
        mesh.position = position;
        mesh.scaling = scaling;
        mesh.metadata = {
            mat_color: color,
            mat_texture: texture,
            mat_specular: new Color3(0.5, 0.5, 0.5),
            mat_shininess: 16,
            texture_scale: new Vector2(2.0, 2.0)
        };
        mesh.material = current_scene.materials['illum_' + this.shading_alg];
        current_scene.models.push(mesh);
    }

    // Sunset desert
    createScene1(scene_idx) {
        this.setupScene(scene_idx, new Vector3(4.0, 4.0, 5.0),
            new Color3(1.0, 0.65, 0.4), new Color3(0.8, 0.5, 0.25));
        let current_scene = this.scenes[scene_idx];
        let scene = current_scene.scene;
        scene.clearColor = new Color4(0.95, 0.45, 0.25, 1.0); // orange sky
        current_scene.ground_mesh.metadata.height_scalar = 0.4; // gentle sand

        let white = RawTexture.CreateRGBTexture(new Uint8Array([255, 255, 255]), 1, 1, scene);
        let pattern = this.checkerTexture(scene, [255, 255, 255], [150, 100, 60]);
        let one = new Vector3(1.0, 1.0, 1.0);

        // setting sun
        this.addModel(scene_idx, CreateSphere('sun', {diameter: 2.5, segments: 32}, scene),
            new Vector3(2.0, 2.2, -9.0), one, new Color3(1.0, 0.85, 0.3), white);
        // distant dunes (stretched spheres)
        this.addModel(scene_idx, CreateSphere('dune_left', {segments: 32}, scene),
            new Vector3(-5.0, 0.0, -7.0), new Vector3(9.0, 2.5, 3.0), new Color3(0.45, 0.2, 0.2), white);
        this.addModel(scene_idx, CreateSphere('dune_right', {segments: 32}, scene),
            new Vector3(5.0, 0.0, -6.0), new Vector3(8.0, 1.8, 3.0), new Color3(0.6, 0.3, 0.2), white);
        // cactus
        this.addModel(scene_idx, this.createHexagonalPrism(scene),
            new Vector3(-2.0, 0.0, 1.0), new Vector3(0.5, 2.0, 0.5), new Color3(0.2, 0.5, 0.25), white);
        // textured crate
        this.addModel(scene_idx, CreateBox('crate', {size: 1}, scene),
            new Vector3(1.5, 0.7, 2.0), one, new Color3(1.0, 1.0, 1.0), pattern);
        let green = new Color3(0.2, 0.5, 0.25);
        [[-3.8, -1.0, 1.6], [3.2, 0.0, 1.9], [0.0, -3.0, 1.4]].forEach(([x, z, tall], i) => {
            this.addModel(scene_idx, this.createHexagonalPrism(scene),
                new Vector3(x, 0.0, z), new Vector3(0.4, tall, 0.4), green, white);
            // side arm: one piece out, one piece up
            this.addModel(scene_idx, CreateBox('arm' + i, {size: 1}, scene),
                new Vector3(x + 0.4, tall * 0.6, z), new Vector3(0.6, 0.2, 0.2), green, white);
            this.addModel(scene_idx, CreateBox('tip' + i, {size: 1}, scene),
                new Vector3(x + 0.6, tall * 0.6 + 0.3, z), new Vector3(0.2, 0.7, 0.2), green, white);
        });
    }

    // Night snow
    createScene2(scene_idx) {
        this.setupScene(scene_idx, new Vector3(-3.0, 4.0, 5.0),
            new Color3(0.6, 0.7, 1.0), new Color3(0.9, 0.9, 0.95));
        let scene = this.scenes[scene_idx].scene;
        let white = RawTexture.CreateRGBTexture(new Uint8Array([255, 255, 255]), 1, 1, scene);
        let checker = this.checkerTexture(scene, [255, 255, 255], [90, 90, 90]);
        let snow = new Color3(0.95, 0.95, 1.0);
        let one = new Vector3(1.0, 1.0, 1.0);

        // snowman (colored only)
        this.addModel(scene_idx, CreateSphere('body', {diameter: 1.4, segments: 32}, scene),
            new Vector3(-1.0, 1.0, 1.0), one, snow, white);
        this.addModel(scene_idx, CreateSphere('middle', {diameter: 1.0, segments: 32}, scene),
            new Vector3(-1.0, 2.0, 1.0), one, snow, white);
        this.addModel(scene_idx, CreateSphere('head', {diameter: 0.7, segments: 32}, scene),
            new Vector3(-1.0, 2.7, 1.0), one, snow, white);
        // colored and textured, non-uniform scale
        this.addModel(scene_idx, CreateBox('present', {size: 1}, scene),
            new Vector3(1.5, 1.2, 1.5), new Vector3(1.5, 1.0, 1.0), new Color3(0.8, 0.1, 0.2), checker);
        this.addModel(scene_idx, CreateBox('present2', {size: 1}, scene),
            new Vector3(0.4, 1.0, 2.5), new Vector3(0.7, 0.7, 0.7), new Color3(0.1, 0.6, 0.2), checker);
        this.addModel(scene_idx, CreateBox('present3', {size: 1}, scene),
            new Vector3(2.8, 1.3, 0.0), new Vector3(0.8, 1.6, 0.8), new Color3(0.9, 0.7, 0.1), checker);
            this.scenes[scene_idx].ground_mesh.metadata.height_scalar = 0.3;
        let black = new Color3(0.08, 0.08, 0.12);
        let orange = new Color3(1.0, 0.55, 0.1);
        let part = (mesh, x, y, z, sx, sy, sz, color, texture = white) => {
            this.addModel(scene_idx, mesh, new Vector3(x, y, z), new Vector3(sx, sy, sz), color, texture);
        };
        let ball = (name) => CreateSphere(name, {segments: 24}, scene);

        // igloo: block-patterned dome with a dark door
        let blocks = this.checkerTexture(scene, [255, 255, 255], [180, 200, 230]);
        part(ball('igloo'), -3.0, 0.2, 0.0, 2.6, 2.4, 2.4, snow, blocks);
        part(ball('door'), -3.0, 0.4, 1.15, 0.8, 1.0, 0.3, black);

        // penguin
        part(ball('p_body'), 0.5, 0.8, 4.0, 0.7, 1.0, 0.6, black);
        part(ball('p_belly'), 0.5, 0.75, 4.22, 0.5, 0.75, 0.3, snow);
        part(ball('p_head'), 0.5, 1.45, 4.0, 0.5, 0.5, 0.5, black);
        part(ball('p_eye1'), 0.4, 1.52, 4.23, 0.09, 0.09, 0.09, snow);
        part(ball('p_eye2'), 0.6, 1.52, 4.23, 0.09, 0.09, 0.09, snow);
        part(ball('p_beak'), 0.5, 1.4, 4.28, 0.14, 0.09, 0.2, orange);
        part(ball('p_foot1'), 0.32, 0.3, 4.2, 0.25, 0.1, 0.35, orange);
        part(ball('p_foot2'), 0.68, 0.3, 4.2, 0.25, 0.1, 0.35, orange);
        for (let i = 0; i < 40; i++) {
            let x = ((i * 37) % 100) / 10 - 5;
            let y = ((i * 53) % 40) / 10 + 0.5;
            let z = ((i * 29) % 60) / 10 - 2;
            part(ball('flake' + i), x, y, z, 0.07, 0.07, 0.07, snow);
        }
    }

    updateShaderUniforms(scene_idx, shader) {
        let current_scene = this.scenes[scene_idx];
        shader.setVector3('camera_position', current_scene.camera.position);
        shader.setColor3('ambient', current_scene.scene.ambientColor);
        shader.setInt('num_lights', current_scene.lights.length);
        let light_positions = [];
        let light_colors = [];
        current_scene.lights.forEach((light) => {
            light_positions.push(light.position.x, light.position.y, light.position.z);
            light_colors.push(light.diffuse);
        });
        shader.setArray3('light_positions', light_positions);
        shader.setColor3Array('light_colors', light_colors);
    }

    getActiveScene() {
        return this.scenes[this.active_scene].scene;
    }
    
    setActiveScene(idx) {
        this.active_scene = idx;
    }

    setShadingAlgorithm(algorithm) {
        this.shading_alg = algorithm;

        this.scenes.forEach((scene) => {
            let materials = scene.materials;
            let ground_mesh = scene.ground_mesh;

            ground_mesh.material = materials['ground_' + this.shading_alg];
            scene.models.forEach((model) => {
                model.material = materials['illum_' + this.shading_alg];
            });
        });
    }

    setHeightScale(scale) {
        this.scenes.forEach((scene) => {
            let ground_mesh = scene.ground_mesh;
            ground_mesh.metadata.height_scalar = scale;
        });
    }
    // method updates the selected light whenever use selects a different light
    setActiveLight(idx) {
        console.log(idx);
        this.active_light = idx;
    }

    // move the selected light using the keyboard input
    moveLight(event) {
        let current_scene = this.scenes[this.active_scene]; // gets the current displayed scene
        let light = current_scene.lights[this.active_light]; // gets the selected light

        // make sure a selected light exists
        if (!light) {
            return;
        }

        let speed = 0.1; // determines how far light moves per key press (adjust if needed)
        let key = event.key.toLowerCase(); // allows both uppercase and lowercase keyboard input

        // move along the x-axis
        if (key === 'a') {
            light.position.x -= speed; // moves light in the negative x direction
        } else if (key === 'd') {
            light.position.x += speed; // moves light in the positive x direction
        }

        // move along the y-axis
        else if (key === 'f') {
            light.position.y -= speed; // moves light in the negative y direction
        } else if (key === 'r') {
            light.position.y += speed; // moves light in the positive y direction
        }

        // move along the z-axis
        else if (key === 'w') {
            light.position.z -= speed; // moves light in the negative z direction
        } else if (key === 's') {
            light.position.z += speed; // moves light in the positive z direction
        }
        console.log(light.position);
    }
}

export { Renderer }
