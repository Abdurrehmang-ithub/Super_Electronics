import React from "react";
import { Users, Plus, Search, Mail, Phone, Award } from "lucide-react";

export default function CustomersPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Customer Directory
            </h1>
            <span className="bg-gray-100 text-gray-700 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-gray-200">
              Retail CRM
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Maintain customer records, contact information, purchase history, and store credit.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-xs">
          <p className="text-xs font-semibold text-gray-500 uppercase">Registered Customers</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">0</p>
          <p className="text-xs text-gray-400 mt-1">Database ready</p>
        </div>
        <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-xs">
          <p className="text-xs font-semibold text-gray-500 uppercase">Loyalty Members</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">0</p>
          <p className="text-xs text-gray-400 mt-1">Points program</p>
        </div>
        <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-xs">
          <p className="text-xs font-semibold text-gray-500 uppercase">Store Credit Balance</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">$0.00</p>
          <p className="text-xs text-gray-400 mt-1">Customer credit accounts</p>
        </div>
      </div>

      {/* Main Table Placeholder Card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by customer name, phone, or email..."
              className="w-full bg-gray-50 border border-gray-300 rounded-lg pl-9 pr-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="p-12 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-gray-100 text-gray-600 flex items-center justify-center mb-4">
            <Users className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-gray-900">
            No Customer Profiles Found
          </h3>
          <p className="text-sm text-gray-500 max-w-md mx-auto mt-1 mb-4">
            Customer directory placeholder ready. New profiles can be attached to POS checkout tickets.
          </p>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Customer Profile
          </button>
        </div>
      </div>
    </div>
  );
}
