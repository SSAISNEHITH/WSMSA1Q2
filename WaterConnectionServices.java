
package com.example.WaterSupplyManagementSystem.services;

import java.util.List;
import org.springframework.stereotype.Service;
import com.example.WaterSupplyManagementSystem.dao.WaterConnectionDao;
import com.example.WaterSupplyManagementSystem.model.WaterConnection;

@Service
public class WaterConnectionServices {
    private final WaterConnectionDao dao;

    public WaterConnectionServices(WaterConnectionDao dao) {
        this.dao = dao;
    }

    public WaterConnection addWaterConnection(WaterConnection connection) {
        return dao.addWaterConnection(connection);
    }

    public List<WaterConnection> getWaterConnections() {
        return dao.getWaterConnections();
    }

    public WaterConnection getWaterConnectionById(Long connectionId) {
        return dao.getWaterConnectionById(connectionId);
    }

    public WaterConnection updateWaterConnection(Long connectionId, WaterConnection connection) {
        return dao.updateWaterConnection(connectionId, connection);
    }

    public WaterConnection deleteWaterConnection(Long connectionId) {
        return dao.deleteWaterConnection(connectionId);
    }
}
