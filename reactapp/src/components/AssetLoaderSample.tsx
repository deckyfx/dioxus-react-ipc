/**
 * AssetLoaderSample - Dynamic Embedded Asset Loading Demo
 *
 * Demonstrates loading embedded Rust assets dynamically via IPC
 */

import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';

export default function AssetLoaderSample() {
  const { darkMode } = useAppStore();
  const [assetData, setAssetData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAsset = async (assetType: 'image' | 'text') => {
    try {
      setLoading(true);
      setError(null);

      const response = await window.dioxusBridge!.fetch(`ipc://assets/${assetType}`, {
        method: 'GET'
      });

      if (response.status === 200) {
        const assetInfo = response.body;

        // For text assets, the data is a URL - fetch the actual content
        if (assetType === 'text' && assetInfo.data) {
          try {
            const textResponse = await fetch(assetInfo.data);
            const textContent = await textResponse.text();
            setAssetData({
              ...assetInfo,
              data: textContent,
              size: textContent.length
            });
          } catch (fetchErr) {
            console.error('Failed to fetch text content:', fetchErr);
            setAssetData(assetInfo); // Fall back to showing URL
          }
        } else {
          setAssetData(assetInfo);
        }
      } else {
        setError(`Failed to load asset: ${response.body?.message || 'Unknown error'}`);
      }
    } catch (err) {
      setError(`Error: ${(err as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={`p-6 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
      <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        1. Dynamic Asset Loading
      </h2>
      <p className={`mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
        Load embedded Rust assets dynamically via IPC with GET requests
      </p>

      <div className="flex gap-3 mb-4">
        <button
          onClick={() => loadAsset('image')}
          disabled={loading}
          className={`px-6 py-3 rounded-lg font-medium transition-colors ${
            darkMode
              ? 'bg-blue-600 hover:bg-blue-700 text-white disabled:bg-gray-700'
              : 'bg-blue-500 hover:bg-blue-600 text-white disabled:bg-gray-300'
          }`}
        >
          Load Image Asset
        </button>
        <button
          onClick={() => loadAsset('text')}
          disabled={loading}
          className={`px-6 py-3 rounded-lg font-medium transition-colors ${
            darkMode
              ? 'bg-green-600 hover:bg-green-700 text-white disabled:bg-gray-700'
              : 'bg-green-500 hover:bg-green-600 text-white disabled:bg-gray-300'
          }`}
        >
          Load Text Asset
        </button>
      </div>

      {loading && (
        <div className={`p-4 rounded-lg ${darkMode ? 'bg-blue-900/30 border-blue-700' : 'bg-blue-50 border-blue-200'} border`}>
          <p className={darkMode ? 'text-blue-300' : 'text-blue-800'}>Loading asset...</p>
        </div>
      )}

      {error && (
        <div className={`p-4 rounded-lg ${darkMode ? 'bg-red-900/30 border-red-700' : 'bg-red-50 border-red-200'} border`}>
          <p className={darkMode ? 'text-red-300' : 'text-red-800'}>{error}</p>
        </div>
      )}

      {assetData && !loading && (
        <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} border`}>
          <h3 className={`font-semibold mb-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
            Asset Details:
          </h3>
          <div className={`space-y-2 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            <p><span className="font-medium">Name:</span> {assetData.name}</p>
            <p><span className="font-medium">Type:</span> {assetData.type}</p>
            <p><span className="font-medium">Size:</span> {assetData.size} bytes</p>
            {assetData.width && assetData.height && (
              <p><span className="font-medium">Dimensions:</span> {assetData.width}x{assetData.height}px</p>
            )}
            <p><span className="font-medium">Message:</span> {assetData.message}</p>

            {assetData.type === 'image/png' && assetData.data && (
              <div className="mt-4">
                <p className="font-medium mb-2">Preview:</p>
                <img
                  src={assetData.data}
                  alt="Loaded asset"
                  className={`border-2 rounded ${darkMode ? 'border-gray-600 bg-gray-900' : 'border-gray-300 bg-white'}`}
                  style={{ maxWidth: '200px', height: 'auto' }}
                />
              </div>
            )}

            {assetData.type === 'text/plain' && assetData.data && (
              <div className="mt-4">
                <p className="font-medium mb-2">Content:</p>
                <pre className={`p-3 rounded ${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-gray-100 text-gray-800'}`}>
                  {assetData.data}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
