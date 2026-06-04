// Types for IDesign feature

export interface RoomDimensions {
  length: number;
  width: number;
  height: number;
}

export interface FurnitureObject {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  properties: {
    category: string;
    name?: string;
  };
}

export interface SceneGraph {
  nodes: FurnitureObject[];
}

export interface DesignJSON {
  scene_graph: SceneGraph;
}

export interface DesignResponse {
  id: number;
  auth0_user_id: string;
  room_description: string;
  room_dimensions: RoomDimensions;
  design_style: string;
  num_objects: number;
  units: string;
  status: 'processing' | 'completed' | 'failed';
  design_json: DesignJSON;
  image_url?: string;  // Generated image from DALL-E or fallback URL
  image_data?: string;  // Base64 encoded image data
  image_s3_url?: string;  // S3 storage URL for generated image
  generated_images?: {
  top_view?: string;
  side_view?: string;
  eye_view?: string;
};
  error_message?: string;
  image_generation_error?: string;  // Image generation error if any
  processing_time_seconds?: number;
  created_at: string;
  updated_at: string;
}

export interface CreateDesignRequest {
  room_description: string;
  room_dimensions: RoomDimensions;
  design_style: string;
  num_objects: number;
  units: string;
}

export interface CreateDesignResponse {
  id: number;
  status: string;
  created_at: string;
}

export interface DesignListResponse {
  designs: DesignResponse[];
  total: number;
  limit: number;
  offset: number;
  pages: number;
}

export interface DesignStatusResponse {
  id: number;
  status: string;
  progress_percent: number;
  processing_time_seconds?: number;
  error_message?: string;
}
