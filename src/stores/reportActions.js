import { defineStore } from "pinia";
import apiClient from '@/services/api';

export const useReportActionsStore = defineStore('reportActions', () => {
    async function deleteReport(reportId) {
        await apiClient.delete(`/reports/${reportId}/`);
    }
    async function updateReportName(reportId, newName) {
        const response = await apiClient.patch(`/reports/${reportId}/`, {
            report_name: newName,
        });
        return response.data;
    }
    return { deleteReport, updateReportName };
});