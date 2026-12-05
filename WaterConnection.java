
package com.example.WaterSupplyManagementSystem.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class WaterConnection {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long connectionId;

    private String consumerName;

    @Column(unique = true)
    private String connectionNumber;

    private String address;

    private String connectionType;

    private String meterNumber;

    private Double monthlyConsumption;

    private String connectionStatus;

    public WaterConnection() {
    }

    public WaterConnection(String consumerName, String connectionNumber, String address, String connectionType, String meterNumber, Double monthlyConsumption, String connectionStatus) {
        this.consumerName = consumerName;
        this.connectionNumber = connectionNumber;
        this.address = address;
        this.connectionType = connectionType;
        this.meterNumber = meterNumber;
        this.monthlyConsumption = monthlyConsumption;
        this.connectionStatus = connectionStatus;
    }

    public Long getConnectionId() {
        return connectionId;
    }

    public void setConnectionId(Long connectionId) {
        this.connectionId = connectionId;
    }

    public String getConsumerName() {
        return consumerName;
    }

    public void setConsumerName(String consumerName) {
        this.consumerName = consumerName;
    }

    public String getConnectionNumber() {
        return connectionNumber;
    }

    public void setConnectionNumber(String connectionNumber) {
        this.connectionNumber = connectionNumber;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getConnectionType() {
        return connectionType;
    }

    public void setConnectionType(String connectionType) {
        this.connectionType = connectionType;
    }

    public String getMeterNumber() {
        return meterNumber;
    }

    public void setMeterNumber(String meterNumber) {
        this.meterNumber = meterNumber;
    }

    public Double getMonthlyConsumption() {
        return monthlyConsumption;
    }

    public void setMonthlyConsumption(Double monthlyConsumption) {
        this.monthlyConsumption = monthlyConsumption;
    }

    public String getConnectionStatus() {
        return connectionStatus;
    }

    public void setConnectionStatus(String connectionStatus) {
        this.connectionStatus = connectionStatus;
    }
}
