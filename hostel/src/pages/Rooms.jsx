"use client"

import { useState, useContext, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { AuthContext } from "../context/AuthContext"
import { useTheme } from "../context/ThemeContext"
import { useData } from "../context/DataContext"
import {
  Layout,
  Menu,
  Table,
  Button,
  Modal,
  Form,
  Select,
  Typography,
  ConfigProvider,
  Space,
  Dropdown,
  message,
  Tag,
  Input,
  Spin,
} from "antd"
import {
  DashboardOutlined,
  HomeOutlined,
  UserOutlined,
  TeamOutlined,
  ToolOutlined,
  FileTextOutlined,
  LogoutOutlined,
  UserSwitchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckSquareOutlined,
} from "@ant-design/icons"
import ThemeToggle from "../components/ThemeToggle"

const { Header, Sider, Content } = Layout
const { Title } = Typography
const { Option } = Select

const Rooms = () => {
  const { logout, user } = useContext(AuthContext)
  const { isDarkMode, themeConfig } = useTheme()
  const navigate = useNavigate()
  const [selectedBlock, setSelectedBlock] = useState("A")
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [form] = Form.useForm()
  const { rooms, loading, error, fetchRooms, addRoom, updateRoom, deleteRoom } = useData()
  const [editingRoom, setEditingRoom] = useState(null)

  // Fetch rooms when component mounts or block changes
  useEffect(() => {
    fetchRooms(selectedBlock)
  }, [selectedBlock])

  const handleBlockChange = (block) => {
    setSelectedBlock(block)
  }

  const handleAddRoom = () => {
    setIsModalVisible(true)
    setEditingRoom(null)
    form.resetFields()
    form.setFieldsValue({ block: selectedBlock })
  }

  const handleEditRoom = (record) => {
    form.setFieldsValue({
      number: record.number,
      status: record.status,
      type: record.type,
      capacity: record.capacity || 1,
    })
    setEditingRoom(record)
    setIsModalVisible(true)
  }

  const handleDeleteRoom = (record) => {
    Modal.confirm({
      title: "Delete Room",
      content: `Are you sure you want to delete Room ${record.number}?`,
      okText: "Yes",
      okType: "danger",
      cancelText: "No",
      onOk: async () => {
        try {
          await deleteRoom(record.id, selectedBlock)
          message.success(`Room ${record.number} has been deleted successfully`)
        } catch (err) {
          message.error("Failed to delete room")
        }
      },
    })
  }

const handleModalOk = async () => {
    form
      .validateFields()
      .then(async (values) => {
        try {
          if (editingRoom) {
            // Edit existing room
            await updateRoom(editingRoom.id, {
              ...values,
              room_number: values.number.toString(),
              block: selectedBlock
            }, selectedBlock)
            message.success("Room updated successfully")
          } else {
            // Add new room
          const roomType = values.capacity === 1 ? 'single' : 
                          values.capacity === 2 ? 'double' : 
                          values.capacity === 3 ? 'triple' : 
                          values.capacity === 4 ? 'quad' : 'single';
          
          await addRoom({
            ...values,
            type: roomType,
            capacity: values.capacity || 1
          }, values.block || selectedBlock)
            message.success("Room added successfully")
          }

          setIsModalVisible(false)
          setEditingRoom(null)
          form.resetFields()
        } catch (err) {
          message.error(err.message || "Failed to save room")
        }
      })
      .catch((info) => {
        console.log("Validate Failed:", info)
      })
  }

  const handleModalCancel = () => {
    setIsModalVisible(false)
    setEditingRoom(null)
    form.resetFields()
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "occupied":
        return "red"
      case "vacant":
        return "green"
      case "blocked":
        return "orange"
      case "store":
        return "gray"
      case "gym":
        return "purple"
      case "dormitory":
        return "blue"
      case "staff":
        return "cyan"
      case "maintenance":
        return "gold"
      default:
        return "default"
    }
  }

  const getRoomTypeDisplay = (room) => {
    if (room.status === "blocked" || room.status === "store") {
      return room.type || "N/A"
    }
    
    const bedCount = room.capacity || 1
    if (bedCount === 1) return "Single"
    if (bedCount === 2) return "Double"
    if (bedCount === 3) return "Triple"
    if (bedCount === 4) return "Quad"
    return `${bedCount}-Bed`
  }

  const renderBedStatus = (room) => {
    if (room.status === "blocked" || room.status === "store") {
      return <span>N/A</span>
    }

    const bedCount = room.capacity || 1
    const occupiedBeds = 0 // Placeholder - will be implemented with booking API
    
    const bedIcons = []
    
    // Occupied beds (red checkboxes)
    for (let i = 0; i < occupiedBeds; i++) {
      bedIcons.push(
        <CheckSquareOutlined 
          key={`occupied-${i}`} 
          style={{ color: "#ff4d4f", fontSize: "16px", margin: "0 2px" }} 
        />
      )
    }
    
    // Vacant beds (green checkboxes)
    for (let i = occupiedBeds; i < bedCount; i++) {
      bedIcons.push(
        <CheckSquareOutlined 
          key={`vacant-${i}`} 
          style={{ color: "#52c41a", fontSize: "16px", margin: "0 2px" }} 
        />
      )
    }
    
    return <div>{bedIcons}</div>
  }

  const columns = [
    {
      title: "ROOM NUMBER",
      dataIndex: "number",
      key: "number",
      sorter: (a, b) => a.number - b.number,
      render: (number) => <strong>{number}</strong>,
    },
    {
      title: "STATUS",
      key: "status",
      filters: [
        { text: "Occupied", value: "occupied" },
        { text: "Vacant", value: "vacant" },
        { text: "Blocked", value: "blocked" },
        { text: "Store", value: "store" },
      ],
      onFilter: (value, record) => record.status === value,
      render: (_, record) => (
        <div>
          <Tag color={getStatusColor(record.status)} style={{ textTransform: "uppercase", marginBottom: "4px" }}>
            {record.status}
          </Tag>
          <div>{renderBedStatus(record)}</div>
        </div>
      ),
    },
    {
      title: "TYPE",
      key: "type",
      filters: [
        { text: "Single", value: "single" },
        { text: "Double", value: "double" },
        { text: "Triple", value: "triple" },
        { text: "Quad", value: "quad" },
        { text: "Store", value: "store" },
      ],
      onFilter: (value, record) => record.type === value,
      render: (_, record) => <span style={{ textTransform: "uppercase" }}>{getRoomTypeDisplay(record)}</span>,
    },
    {
      title: "CAPACITY",
      key: "capacity",
      render: (_, record) => record.capacity || 1,
    },
    {
      title: "ACTIONS",
      key: "actions",
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
            onClick={() => handleEditRoom(record)}
          >
            EDIT
          </Button>
          <Button
            danger
            icon={<DeleteOutlined />}
            size="small"
            onClick={() => handleDeleteRoom(record)}
          >
            DELETE
          </Button>
        </Space>
      ),
    },
  ]

  const userMenu = (
    <Menu theme={isDarkMode ? "dark" : "light"} style={{ background: isDarkMode ? "#1f1f1f" : "#ffffff" }}>
      <Menu.Item
        key="logout"
        icon={<LogoutOutlined />}
        onClick={logout}
        style={{ color: isDarkMode ? "#fff" : "#000" }}
      >
        Logout
      </Menu.Item>
    </Menu>
  )

  if (loading) {
    return (
      <ConfigProvider theme={themeConfig}>
        <Layout style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Spin size="large" />
        </Layout>
      </ConfigProvider>
    )
  }

  if (error) {
    return (
      <ConfigProvider theme={themeConfig}>
        <Layout style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ textAlign: "center" }}>
            <h2>Error loading rooms</h2>
            <p>{error}</p>
            <Button type="primary" onClick={() => fetchRooms(selectedBlock)}>
              Retry
            </Button>
          </div>
        </Layout>
      </ConfigProvider>
    )
  }

  return (
    <ConfigProvider theme={themeConfig}>
      <Layout style={{ minHeight: "100vh" }}>
        {/* Sidebar */}
        <Sider
          width={250}
          style={{
            background: isDarkMode ? "#1f1f1f" : "#ffffff",
            boxShadow: "2px 0 8px 0 rgba(0,0,0,0.1)",
          }}
        >
          <div
            style={{
              padding: "24px",
              textAlign: "center",
              borderBottom: `1px solid ${isDarkMode ? "#434343" : "#d9d9d9"}`,
            }}
          >
            <Title
              level={3}
              style={{ margin: 0, color: isDarkMode ? "rgba(255, 255, 255, 0.85)" : "rgba(0, 0, 0, 0.88)" }}
            >
              HOSTEL
            </Title>
            <Title
              level={3}
              style={{ margin: 0, color: isDarkMode ? "rgba(255, 255, 255, 0.85)" : "rgba(0, 0, 0, 0.88)" }}
            >
              MANAGEMENT
            </Title>
          </div>

          <Menu
            theme={isDarkMode ? "dark" : "light"}
            mode="inline"
            selectedKeys={["2"]}
            style={{
              borderRight: 0,
              padding: "16px 0",
              background: isDarkMode ? "#1f1f1f" : "#ffffff",
            }}
          >
            <Menu.Item key="1" icon={<DashboardOutlined />} onClick={() => navigate("/")}>
              Dashboard
            </Menu.Item>
            <Menu.Item key="2" icon={<HomeOutlined />} onClick={() => navigate("/rooms")}>
              Rooms
            </Menu.Item>
            <Menu.Item key="3" icon={<UserOutlined />} onClick={() => navigate("/trainees")}>
              Trainees
            </Menu.Item>
            <Menu.Item key="4" icon={<TeamOutlined />} onClick={() => navigate("/allotments")}>
              Allotments
            </Menu.Item>
            <Menu.Item key="5" icon={<ToolOutlined />} onClick={() => navigate("/amenities")}>
              Amenities
            </Menu.Item>
            <Menu.Item key="6" icon={<FileTextOutlined />} onClick={() => navigate("/reports")}>
              Reports
            </Menu.Item>
          </Menu>
        </Sider>

        <Layout>
          {/* Header */}
          <Header
            style={{
              background: isDarkMode ? "#1f1f1f" : "#ffffff",
              padding: "0 24px",
              boxShadow: "0 2px 8px 0 rgba(0,0,0,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: `1px solid ${isDarkMode ? "#434343" : "#d9d9d9"}`,
            }}
          >
            <Title
              level={4}
              style={{ margin: 0, color: isDarkMode ? "rgba(255, 255, 255, 0.85)" : "rgba(0, 0, 0, 0.88)" }}
            >
              Rooms
            </Title>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <ThemeToggle />
              <Dropdown overlay={userMenu} placement="bottomRight">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    cursor: "pointer",
                  }}
                >
                  <UserSwitchOutlined
                    style={{
                      marginRight: 8,
                      color: isDarkMode ? "rgba(255, 255, 255, 0.85)" : "rgba(0, 0, 0, 0.88)",
                    }}
                  />
                  <span style={{ color: isDarkMode ? "rgba(255, 255, 255, 0.85)" : "rgba(0, 0, 0, 0.88)" }}>
                    {user?.username || "Admin"}
                  </span>
                </div>
              </Dropdown>
            </div>
          </Header>

          {/* Main Content */}
          <Content
            style={{
              margin: "24px",
              padding: 24,
              background: isDarkMode ? "#1f1f1f" : "#ffffff",
              minHeight: 280,
              color: isDarkMode ? "rgba(255, 255, 255, 0.85)" : "rgba(0, 0, 0, 0.88)",
            }}
          >
            {/* Controls Section */}
            <div style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleAddRoom}
                style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
              >
                ADD ROOM
              </Button>
              <Select value={selectedBlock} onChange={handleBlockChange} style={{ width: 120 }}>
                <Option value="A">BLOCK A</Option>
                <Option value="B">BLOCK B</Option>
                <Option value="C">BLOCK C</Option>
              </Select>
            </div>

            {/* Rooms Table */}
            <Table
              columns={columns}
              dataSource={rooms[selectedBlock] || []}
              rowKey="id"
              loading={loading}
              pagination={{
                pageSize: 15,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} rooms`,
              }}
              style={{
                background: isDarkMode ? "#1f1f1f" : "#ffffff",
              }}
            />

            {/* Add/Edit Room Modal */}
            <Modal
              title={editingRoom ? "Edit Room" : "Add New Room"}
              visible={isModalVisible}
              onOk={handleModalOk}
              onCancel={handleModalCancel}
              width={500}
            >
              <Form form={form} layout="vertical" name="room_form">
                <Form.Item
                  name="number"
                  label="Room Number"
                  rules={[
                    { required: true, message: "Please input room number!" },
                    {
                      validator: (_, value) => {
                        if (!value) return Promise.resolve()
                        if (!/^\d+$/.test(value)) {
                          return Promise.reject(new Error("Room number must contain only digits!"))
                        }
                        const num = parseInt(value)
                        if (num < 1 || num > 200) {
                          return Promise.reject(new Error("Room number must be between 1 and 200!"))
                        }
                        return Promise.resolve()
                      }
                    }
                  ]}
                >
                  <Input disabled={!!editingRoom} placeholder="Enter room number" />
                </Form.Item>

                {!editingRoom && (
                  <Form.Item name="block" label="Block" rules={[{ required: true, message: "Please select block!" }]}>
                    <Select>
                      <Option value="A">Block A</Option>
                      <Option value="B">Block B</Option>
                      <Option value="C">Block C</Option>
                    </Select>
                  </Form.Item>
                )}

                <Form.Item name="capacity" label="Capacity" rules={[{ required: true, message: "Please select capacity!" }]}>
                  <Select>
                    <Option value={1}>1 Bed</Option>
                    <Option value={2}>2 Beds</Option>
                    <Option value={3}>3 Beds</Option>
                    <Option value={4}>4 Beds</Option>
                  </Select>
                </Form.Item>

                <Form.Item name="status" label="Status" rules={[{ required: true, message: "Please select status!" }]}>
                  <Select>
                    <Option value="vacant">Vacant</Option>
                    <Option value="occupied">Occupied</Option>
                    <Option value="blocked">Blocked</Option>
                    <Option value="store">Store</Option>
                    <Option value="gym">Gym</Option>
                    <Option value="dormitory">Dormitory</Option>
                    <Option value="staff">Staff</Option>
                    <Option value="maintenance">Maintenance</Option>
                  </Select>
                </Form.Item>

                {/* Room type is now determined by capacity and status */}
              </Form>
            </Modal>
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  )
}

export default Rooms
