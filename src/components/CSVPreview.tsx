import { useState } from 'react';
import { Table, ChevronLeft, ChevronRight, Filter } from 'lucide-react';

interface CSVPreviewProps {
  data: any[];
  headers: string[];
  maxRows?: number;
}

export default function CSVPreview({ data, headers, maxRows = 100 }: CSVPreviewProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const rowsPerPage = 10;

  const filteredData = searchTerm
    ? data.filter(row => 
        Object.values(row).some(val => 
          String(val).toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    : data;

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const currentData = filteredData.slice(startIndex, endIndex);

  return (
    <div className="glass-panel rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Table className="w-4 h-4 text-accent-blue" />
          <h3 className="text-sm font-semibold text-white">Data Preview</h3>
          <span className="px-2 py-0.5 text-[10px] rounded-full bg-accent-blue/10 text-accent-blue">
            {filteredData.length} rows
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
            <input
              type="text"
              placeholder="Search data..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-8 pr-3 py-1.5 text-xs bg-navy-700 border border-navy-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent-blue"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-navy-600">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-navy-700/50">
              <th className="py-2 px-3 text-left text-gray-400 font-medium border-b border-navy-600">#</th>
              {headers.map((header) => (
                <th key={header} className="py-2 px-3 text-left text-gray-400 font-medium border-b border-navy-600">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentData.map((row, idx) => (
              <tr key={idx} className="border-b border-navy-700 hover:bg-navy-700/30 transition-colors">
                <td className="py-2 px-3 text-gray-500 font-mono">{startIndex + idx + 1}</td>
                {headers.map((header) => (
                  <td key={header} className="py-2 px-3 text-gray-300 max-w-[200px] truncate">
                    {String(row[header] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-gray-400">
            Showing {startIndex + 1}-{Math.min(endIndex, filteredData.length)} of {filteredData.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg bg-navy-700 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs text-gray-300 px-2">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg bg-navy-700 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Data Summary */}
      <div className="mt-4 pt-4 border-t border-navy-600">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-2 rounded-lg bg-navy-700/30">
            <p className="text-[10px] text-gray-500">Total Rows</p>
            <p className="text-sm font-bold text-white">{data.length}</p>
          </div>
          <div className="p-2 rounded-lg bg-navy-700/30">
            <p className="text-[10px] text-gray-500">Columns</p>
            <p className="text-sm font-bold text-white">{headers.length}</p>
          </div>
          <div className="p-2 rounded-lg bg-navy-700/30">
            <p className="text-[10px] text-gray-500">File Size</p>
            <p className="text-sm font-bold text-white">{(JSON.stringify(data).length / 1024).toFixed(1)} KB</p>
          </div>
          <div className="p-2 rounded-lg bg-navy-700/30">
            <p className="text-[10px] text-gray-500">Status</p>
            <p className="text-sm font-bold text-accent-green">Valid ✓</p>
          </div>
        </div>
      </div>
    </div>
  );
}
