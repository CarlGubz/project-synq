import type { ChangeEvent } from 'react';
import { useStore } from '@/store/useStore';

interface Props {
  albumId: string;
  label: string;
}

export function AddPhotosButton({ albumId, label }: Props) {
  const addPhotos = useStore((s) => s.addPhotos);
  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length) addPhotos(albumId, files);
    e.target.value = '';
  };
  return (
    <label className="addph">
      {label}
      <input type="file" accept="image/*" multiple onChange={onChange} />
    </label>
  );
}
