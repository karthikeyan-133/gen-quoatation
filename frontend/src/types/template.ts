export interface TemplateLayoutField {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  value?: string;
}

export interface TemplateResponse {
  _id: string;
  name: string;
  fileUrl: string;
  layout: TemplateLayoutField[];
  createdAt: string;
}
