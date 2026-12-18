import { imageUploadProblem, IMAGE_UPLOAD_MAX_BYTES } from './image-upload';

describe('imageUploadProblem', () => {
  it('aceita JPG, PNG e WebP até 5 MB', () => {
    expect(imageUploadProblem({ type: 'image/webp', size: IMAGE_UPLOAD_MAX_BYTES })).toBeNull();
    expect(imageUploadProblem({ type: 'image/jpeg', size: 1000 })).toBeNull();
  });

  it('recusa outros tipos e arquivos grandes', () => {
    expect(imageUploadProblem({ type: 'image/gif', size: 1000 })).toContain('JPG, PNG ou WebP');
    expect(imageUploadProblem({ type: 'image/png', size: IMAGE_UPLOAD_MAX_BYTES + 1 })).toContain(
      '5 MB',
    );
  });
});
