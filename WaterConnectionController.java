
package com.example.WaterSupplyManagementSystem.controller;

import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.example.WaterSupplyManagementSystem.model.WaterConnection;
import com.example.WaterSupplyManagementSystem.services.WaterConnectionServices;

@RestController
@RequestMapping("/api/water-connections")
public class WaterConnectionController {
    private final WaterConnectionServices services;

    public WaterConnectionController(WaterConnectionServices services) {
        this.services = services;
    }

    @PostMapping
    public WaterConnection addWaterConnection(@RequestBody WaterConnection connection) {
        return services.addWaterConnection(connection);
    }

    @GetMapping
    public List<WaterConnection> getWaterConnections() {
        return services.getWaterConnections();
    }

    @GetMapping("/{id}")
    public WaterConnection getWaterConnectionById(@PathVariable("id") Long connectionId) {
        return services.getWaterConnectionById(connectionId);
    }

    @PutMapping("/{id}")
    public WaterConnection updateWaterConnection(@PathVariable("id") Long connectionId, @RequestBody WaterConnection connection) {
        return services.updateWaterConnection(connectionId, connection);
    }

    @DeleteMapping("/{id}")
    public WaterConnection deleteWaterConnection(@PathVariable("id") Long connectionId) {
        return services.deleteWaterConnection(connectionId);
    }
}
