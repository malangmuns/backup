import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Save, Upload, Eye } from 'lucide-react';

const Settings: React.FC = () => {
  const { settings, setSettings } = useApp();
  const [formData, setFormData] = useState(settings);
  const [previewLogo, setPreviewLogo] = useState(false);

  const handleSave = () => {
    setSettings(formData);
    alert('Settings saved successfully!');
  };

  const handleReset = () => {
    setFormData(settings);
  };

  const testImageUrl = async (url: string) => {
    try {
      const response = await fetch(url, { method: 'HEAD' });
      return response.ok;
    } catch {
      return false;
    }
  };

  const handleLogoUrlChange = async (url: string) => {
    setFormData({ ...formData, logoUrl: url });
    if (url) {
      const isValid = await testImageUrl(url);
      if (!isValid) {
        alert('Warning: The logo URL might not be accessible or valid.');
      }
    }
  };

  const sampleLogos = [
    'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg',
    'https://images.pexels.com/photos/1181263/pexels-photo-1181263.jpeg'
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
        <div className="flex gap-2">
          <button
            onClick={handleReset}
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
          >
            Reset
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold mb-4">Company Information</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company Name
            </label>
            <input
              type="text"
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              placeholder="Enter company name"
            />
            <p className="text-sm text-gray-500 mt-1">
              This will be displayed in the header and PDF reports.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company Logo URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={formData.logoUrl}
                onChange={(e) => handleLogoUrlChange(e.target.value)}
                className="flex-1 border border-gray-300 rounded-md px-3 py-2"
                placeholder="https://example.com/logo.png"
              />
              <button
                onClick={() => setPreviewLogo(!previewLogo)}
                className="flex items-center gap-2 border border-gray-300 rounded-md px-3 py-2 hover:bg-gray-50"
              >
                <Eye className="w-4 h-4" />
                Preview
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              URL to your company logo. Supported formats: PNG, JPG, SVG (recommended height: 60px, width flexible)
            </p>
            
            {/* Sample logos */}
            <div className="mt-2">
              <p className="text-sm font-medium text-gray-700 mb-2">Sample logos:</p>
              <div className="flex gap-2">
                {sampleLogos.map((url, index) => (
                  <button
                    key={index}
                    onClick={() => handleLogoUrlChange(url)}
                    className="text-sm text-blue-600 hover:text-blue-800 underline"
                  >
                    Sample {index + 1}
                  </button>
                ))}
              </div>
            </div>
            
            {previewLogo && formData.logoUrl && (
              <div className="mt-3 p-3 bg-gray-50 rounded-md">
                <p className="text-sm font-medium text-gray-700 mb-2">Logo Preview:</p>
                <img
                  src={formData.logoUrl}
                  alt="Logo Preview"
                  className="h-12 max-w-48 object-contain rounded-lg"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling!.textContent = 'Failed to load image';
                  }}
                />
                <p className="text-xs text-gray-500 mt-1">Logo preview</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold mb-4">PDF Report Settings</h3>
        
        <div className="space-y-4">
          <div className="space-y-6">
            {/* Backup Report Settings */}
            <div className="border rounded-lg p-4 bg-gray-50">
              <h4 className="text-md font-semibold mb-4 text-gray-800">Backup Report Settings</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Footer Left
                  </label>
                  <input
                    type="text"
                    value={formData.backupReport.footerLeft}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      backupReport: { ...formData.backupReport, footerLeft: e.target.value }
                    })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="e.g., Effective Date"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Text to appear on the left side of the PDF footer.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Footer Right
                  </label>
                  <input
                    type="text"
                    value={formData.backupReport.footerRight}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      backupReport: { ...formData.backupReport, footerRight: e.target.value }
                    })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="e.g., Document Code"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Text to appear on the right side of the PDF footer.
                  </p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Backup Report Footer
                </label>
                <input
                  type="text"
                  value={formData.backupReport.reportFooter}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    backupReport: { ...formData.backupReport, reportFooter: e.target.value }
                  })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="e.g., Server Backup Status Check Sheet"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Additional footer text for backup status reports.
                </p>
              </div>
            </div>

            {/* Problem Report Settings */}
            <div className="border rounded-lg p-4 bg-gray-50">
              <h4 className="text-md font-semibold mb-4 text-gray-800">Problem Report Settings</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Footer Left
                  </label>
                  <input
                    type="text"
                    value={formData.problemReport.footerLeft}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      problemReport: { ...formData.problemReport, footerLeft: e.target.value }
                    })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="e.g., Effective Date"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Text to appear on the left side of the PDF footer.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Footer Right
                  </label>
                  <input
                    type="text"
                    value={formData.problemReport.footerRight}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      problemReport: { ...formData.problemReport, footerRight: e.target.value }
                    })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="e.g., Document Code"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Text to appear on the right side of the PDF footer.
                  </p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Problem Report Footer
                </label>
                <input
                  type="text"
                  value={formData.problemReport.reportFooter}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    problemReport: { ...formData.problemReport, reportFooter: e.target.value }
                  })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="e.g., Problem Tracking Report"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Additional footer text for problem tracking reports.
                </p>
              </div>
            </div>

            {/* Restore Report Settings */}
            <div className="border rounded-lg p-4 bg-gray-50">
              <h4 className="text-md font-semibold mb-4 text-gray-800">Restore Report Settings</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Footer Left
                  </label>
                  <input
                    type="text"
                    value={formData.restoreReport.footerLeft}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      restoreReport: { ...formData.restoreReport, footerLeft: e.target.value }
                    })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="e.g., Effective Date"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Text to appear on the left side of the PDF footer.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Footer Right
                  </label>
                  <input
                    type="text"
                    value={formData.restoreReport.footerRight}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      restoreReport: { ...formData.restoreReport, footerRight: e.target.value }
                    })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="e.g., Document Code"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Text to appear on the right side of the PDF footer.
                  </p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Restore Report Footer
                </label>
                <input
                  type="text"
                  value={formData.restoreReport.reportFooter}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    restoreReport: { ...formData.restoreReport, reportFooter: e.target.value }
                  })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="e.g., Server Restore Status Report"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Additional footer text for restore status reports.
                </p>
              </div>
            </div>

            {/* Restore Problem Report Settings */}
            <div className="border rounded-lg p-4 bg-gray-50">
              <h4 className="text-md font-semibold mb-4 text-gray-800">Restore Problem Report Settings</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Footer Left
                  </label>
                  <input
                    type="text"
                    value={formData.restoreProblemReport.footerLeft}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      restoreProblemReport: { ...formData.restoreProblemReport, footerLeft: e.target.value }
                    })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="e.g., Effective Date"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Text to appear on the left side of the PDF footer.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Footer Right
                  </label>
                  <input
                    type="text"
                    value={formData.restoreProblemReport.footerRight}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      restoreProblemReport: { ...formData.restoreProblemReport, footerRight: e.target.value }
                    })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="e.g., Document Code"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Text to appear on the right side of the PDF footer.
                  </p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Restore Problem Report Footer
                </label>
                <input
                  type="text"
                  value={formData.restoreProblemReport.reportFooter}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    restoreProblemReport: { ...formData.restoreProblemReport, reportFooter: e.target.value }
                  })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="e.g., Restore Problem Tracking Report"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Additional footer text for restore problem tracking reports.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold mb-4">Preview</h3>
        <div className="space-y-4">
          <div className="border rounded-lg p-4 bg-gray-50">
            <h4 className="text-sm font-semibold mb-2 text-gray-700">Backup Report Preview</h4>
            <div>
              <div className="flex items-center mb-4">
                {formData.logoUrl && (
                  <img
                    src={formData.logoUrl}
                    alt="Company Logo"
                    className="h-12 max-w-48 object-contain rounded-lg mr-4"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{formData.companyName}</h4>
                  <p className="text-sm text-gray-600">{formData.backupReport.reportFooter}</p>
                </div>
              </div>
              <div className="border-t pt-4 flex justify-between text-sm text-gray-600">
                <span>{formData.backupReport.footerLeft}</span>
                <span>Page 1 of 1</span>
                <span>{formData.backupReport.footerRight}</span>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-gray-50">
            <h4 className="text-sm font-semibold mb-2 text-gray-700">Problem Report Preview</h4>
            <div>
              <div className="flex items-center mb-4">
                {formData.logoUrl && (
                  <img
                    src={formData.logoUrl}
                    alt="Company Logo"
                    className="h-12 max-w-48 object-contain rounded-lg mr-4"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{formData.companyName}</h4>
                  <p className="text-sm text-gray-600">{formData.problemReport.reportFooter}</p>
                </div>
              </div>
              <div className="border-t pt-4 flex justify-between text-sm text-gray-600">
                <span>{formData.problemReport.footerLeft}</span>
                <span>Page 1 of 1</span>
                <span>{formData.problemReport.footerRight}</span>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-gray-50">
            <h4 className="text-sm font-semibold mb-2 text-gray-700">Restore Report Preview</h4>
            <div>
              <div className="flex items-center mb-4">
                {formData.logoUrl && (
                  <img
                    src={formData.logoUrl}
                    alt="Company Logo"
                    className="h-12 max-w-48 object-contain rounded-lg mr-4"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{formData.companyName}</h4>
                  <p className="text-sm text-gray-600">{formData.restoreReport.reportFooter}</p>
                </div>
              </div>
              <div className="border-t pt-4 flex justify-between text-sm text-gray-600">
                <span>{formData.restoreReport.footerLeft}</span>
                <span>Page 1 of 1</span>
                <span>{formData.restoreReport.footerRight}</span>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-gray-50">
            <h4 className="text-sm font-semibold mb-2 text-gray-700">Restore Problem Report Preview</h4>
            <div>
              <div className="flex items-center mb-4">
                {formData.logoUrl && (
                  <img
                    src={formData.logoUrl}
                    alt="Company Logo"
                    className="h-12 max-w-48 object-contain rounded-lg mr-4"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{formData.companyName}</h4>
                  <p className="text-sm text-gray-600">{formData.restoreProblemReport.reportFooter}</p>
                </div>
              </div>
              <div className="border-t pt-4 flex justify-between text-sm text-gray-600">
                <span>{formData.restoreProblemReport.footerLeft}</span>
                <span>Page 1 of 1</span>
                <span>{formData.restoreProblemReport.footerRight}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;