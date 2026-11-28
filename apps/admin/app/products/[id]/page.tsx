'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function ProductEditRedirectPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const id = rawId ? decodeURIComponent(rawId).trim() : '';

  useEffect(() => {
    if (id) {
      router.replace(`/?tab=product-editor&id=${encodeURIComponent(id)}`);
    } else {
      router.replace('/?tab=products');
    }
  }, [id, router]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F5F7F6' }}>
      <div style={{ textAlign: 'center' }}>
        <i className="fa-solid fa-circle-notch fa-spin" style={{ fontSize: '32px', color: '#173F35', marginBottom: '14px' }}></i>
        <p style={{ color: '#173F35', fontWeight: 600, fontSize: '15px' }}>
          Opening Dedicated Product Editor...
        </p>
      </div>
    </div>
  );
}
