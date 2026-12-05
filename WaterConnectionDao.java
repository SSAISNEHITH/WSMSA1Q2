
package com.example.WaterSupplyManagementSystem.dao;

import java.util.List;
import org.springframework.stereotype.Component;
import com.example.WaterSupplyManagementSystem.model.WaterConnection;
import com.example.WaterSupplyManagementSystem.repository.WaterConnectionRepository;

@Component
public class WaterConnectionDao {
    private final WaterConnectionRepository repository;

    public WaterConnectionDao(WaterConnectionRepository repository) {
        this.repository = repository;
    }

    public WaterConnection addWaterConnection(WaterConnection connection) {
        return repository.save(connection);
    }

    public List<WaterConnection> getWaterConnections() {
        return repository.findAll();
    }

    public WaterConnection getWaterConnectionById(Long connectionId) {
        return repository.findById(connectionId).orElseThrow();
    }

    public WaterConnection updateWaterConnection(Long connectionId, WaterConnection connection) {
        WaterConnection oldData = repository.findById(connectionId).orElseThrow();

        oldData.setConsumerName(connection.getConsumerName());
        oldData.setConnectionNumber(connection.getConnectionNumber());
        oldData.setAddress(connection.getAddress());
        oldData.setConnectionType(connection.getConnectionType());
        oldData.setMeterNumber(connection.getMeterNumber());
        oldData.setMonthlyConsumption(connection.getMonthlyConsumption());
        oldData.setConnectionStatus(connection.getConnectionStatus());

        return repository.save(oldData);
    }

    public WaterConnection deleteWaterConnection(Long connectionId) {
        WaterConnection oldData = repository.findById(connectionId).orElseThrow();
        repository.delete(oldData);
        return oldData;
    }
}
