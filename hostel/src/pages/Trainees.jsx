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
  Input,
  Button,
  Modal,
  Form,
  Select,
  Typography,
  ConfigProvider,
  Space,
  Dropdown,
  message,
  DatePicker,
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
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  EyeOutlined,
  ReloadOutlined,
} from "@ant-design/icons"
import ThemeToggle from "../components/ThemeToggle"

const { RangePicker } = DatePicker
const { Header, Sider, Content } = Layout
const { Title } = Typography
const { Option } = Select

const Trainees = () => {
  const { logout, user } = useContext(AuthContext)
  const { isDarkMode, themeConfig } = useTheme()
  const navigate = useNavigate()
  const [searchText, setSearchText] = useState("")
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [editingTrainee, setEditingTrainee] = useState(null)
  const { allocateRoom, checkoutTrainee, updateTrainee, getAllTrainees, fetchTrainees } = useData()
  const [trainees, setTrainees] = useState([])
  const [selectedStatus, setSelectedStatus] = useState("staying")
  const [dateRange, setDateRange] = useState(null)

  // Fetch trainees on component mount
  useEffect(() => {
    fetchTrainees()
  }, [])

  // Update trainees when context changes or filter changes
  useEffect(() => {
    console.log('=== TRAINEES COMPONENT UPDATING ===');
    console.log('Selected status:', selectedStatus);
    console.log('Search text:', searchText);
    console.log('Date range:', dateRange);
    
    let allTrainees = getAllTrainees()
    console.log('Total trainees from context:', allTrainees.length);
    console.log('Sample trainees:', allTrainees.slice(0, 3));

    // Filter by status
    if (selectedStatus !== "all") {
      const beforeStatusFilter = allTrainees.length;
      allTrainees = allTrainees.filter((trainee) => trainee.status === selectedStatus)
      console.log(`Status filter: ${beforeStatusFilter} -> ${allTrainees.length} (filter: ${selectedStatus})`);
    }

    // Filter by date range
    if (dateRange && dateRange[0] && dateRange[1]) {
      const beforeDateFilter = allTrainees.length;
      const startDate = dateRange[0]
      const endDate = dateRange[1]

      allTrainees = allTrainees.filter((trainee) => {
        if (!trainee.from || !trainee.to) {
          console.log(`Trainee ${trainee.id} (${trainee.name}) missing date fields: from=${trainee.from}, to=${trainee.to}`);
          return false;
        }
        
        try {
          const traineeStart = new Date(trainee.from)
          const traineeEnd = new Date(trainee.to)

          // Check if trainee's stay period overlaps with selected date range
          return traineeStart <= endDate && traineeEnd >= startDate
        } catch (error) {
          console.error('Error parsing trainee dates:', error, trainee);
          return false
        }
      })
      console.log(`Date range filter: ${beforeDateFilter} -> ${allTrainees.length}`);
    }

    // Apply search filter
    if (searchText) {
      const beforeSearchFilter = allTrainees.length;
      allTrainees = allTrainees.filter(
        (trainee) =>
          trainee.name.toLowerCase().includes(searchText.toLowerCase()) ||
          trainee.designation.toLowerCase().includes(searchText.toLowerCase()) ||
          trainee.division.toLowerCase().includes(searchText.toLowerCase()) ||
          (trainee.training_under && trainee.training_under.toLowerCase().includes(searchText.toLowerCase())) ||
          trainee.mobile.includes(searchText),
      )
      console.log(`Search filter: ${beforeSearchFilter} -> ${allTrainees.length} (search: "${searchText}")`);
    }

    console.log('Final filtered trainees count:', allTrainees.length);
    console.log('Final trainees sample:', allTrainees.slice(0, 3));
    console.log('=== TRAINEES COMPONENT UPDATE COMPLETE ===');
    
    setTrainees(allTrainees)
  }, [selectedStatus, searchText, dateRange]) // Removed trainees from dependencies

  const handleSearch = (value) => {
    setSearchText(value)
  }

  const handleStatusChange = (status) => {
    setSelectedStatus(status)
  }

  const handleAddTrainee = () => {
    setIsModalVisible(true)
    setEditingTrainee(null)
    form.resetFields()
  }

  // Validation rules
  const nameValidation = [
    { required: true, message: "This field is required!" },
    { 
      pattern: /^[a-zA-Z\s.]+$/, 
      message: "Only letters, spaces, and dots are allowed!" 
    },
    { 
      min: 2, 
      message: "Name must be at least 2 characters long!" 
    }
  ]

  const phoneValidation = [
    { required: true, message: "Phone number is required!" },
    { 
      pattern: /^[0-9]{10}$/, 
      message: "Phone number must be exactly 10 digits!" 
    }
  ]

  const handleModalOk = () => {
    form
      .validateFields()
      .then((values) => {
        if (editingTrainee) {
          // Edit existing trainee
          const updatedData = {
            name: values.name,
            designation: values.designation,
            division: values.division,
            mobile: values.mobile,
            roomNumber: values.roomNumber ? Number.parseInt(values.roomNumber) : null,
            from: values.from,
            to: values.to,
            checkoutDate: values.checkoutDate,
          }

          const success = updateTrainee(editingTrainee.id, updatedData)
          if (success) {
            message.success("Trainee updated successfully")
          } else {
            message.error("Failed to update trainee")
            return
          }
        } else {
          // Add new trainee
          const newTrainee = {
            name: values.name,
            designation: values.designation,
            division: values.division,
            mobile: values.mobile,
            from: values.from,
            to: values.to,
            checkoutDate: values.checkoutDate,
            status: "staying",
          }

          // Add to the appropriate block based on room number
          let targetBlock = "A"
          if (values.roomNumber >= 44 && values.roomNumber <= 86) targetBlock = "B"
          else if (values.roomNumber >= 87 && values.roomNumber <= 114) targetBlock = "C"

          try {
            allocateRoom(newTrainee, values.roomNumber, targetBlock)
            message.success("Trainee added successfully")
          } catch (error) {
            message.error("Failed to add trainee. Room might not be available.")
            return
          }
        }

        setIsModalVisible(false)
        form.resetFields()
        setEditingTrainee(null)
      })
      .catch((info) => {
        console.log("Validate Failed:", info)
      })
  }

  const handleModalCancel = () => {
    setIsModalVisible(false)
    setEditingTrainee(null)
    form.resetFields()
  }

  const handleViewTrainee = (record) => {
    Modal.info({
      title: `Trainee Details - ${record.name}`,
      content: (
        <div style={{ padding: "16px 0" }}>
          <p style={{ marginBottom: "8px" }}>
            <strong>ID:</strong> {record.id}
          </p>
          <p style={{ marginBottom: "8px" }}>
            <strong>Name:</strong> {record.name}
          </p>
          <p style={{ marginBottom: "8px" }}>
            <strong>Designation:</strong> {record.designation || "N/A"}
          </p>
          <p style={{ marginBottom: "8px" }}>
            <strong>Division:</strong> {record.division || "N/A"}
          </p>
          <p style={{ marginBottom: "8px" }}>
            <strong>Training Under:</strong> {record.training_under || "N/A"}
          </p>
          <p style={{ marginBottom: "8px" }}>
            <strong>Mobile:</strong> {record.mobile || "N/A"}
          </p>
          <p style={{ marginBottom: "8px" }}>
            <strong>Room Number:</strong> {record.roomNumber || "N/A"}
          </p>
          <p style={{ marginBottom: "8px" }}>
            <strong>From:</strong> {record.from || "N/A"}
          </p>
          <p style={{ marginBottom: "8px" }}>
            <strong>To:</strong> {record.to || "N/A"}
          </p>
          <p style={{ marginBottom: "8px" }}>
            <strong>Status:</strong> {record.status || "N/A"}
          </p>
          <p style={{ marginBottom: "8px" }}>
            <strong>Emergency Contact:</strong> {record.emergency_contact_name ? `${record.emergency_contact_name} (${record.emergency_contact_relation}) - ${record.emergency_contact_number}` : "N/A"}
          </p>
        </div>
      ),
      width: 600,
      okText: "Close",
      centered: true,
    })
  }

  const handleEditTrainee = (record) => {
    form.setFieldsValue({
      name: record.name,
      designation: record.designation,
      division: record.division,
      mobile: record.mobile,
      roomNumber: record.roomNumber,
      from: record.from,
      to: record.to,
      checkoutDate: record.checkoutDate,
    })
    setEditingTrainee(record)
    setIsModalVisible(true)
  }

  const handleCheckoutTrainee = (record) => {
    console.log("Checkout button clicked for:", record)

    Modal.confirm({
      title: "Checkout Trainee",
      content: (
        <div>
          <p>
            Are you sure you want to checkout <strong>{record.name}</strong>?
          </p>
          <p>This will free up Room {record.roomNumber} but keep the trainee record.</p>
        </div>
      ),
      okText: "Yes, Checkout",
      okType: "primary",
      cancelText: "Cancel",
      centered: true,
      onOk() {
        console.log("Confirming checkout for:", record.id)

        const success = checkoutTrainee(record.id)
        if (success) {
          message.success(`${record.name} has been checked out successfully`)
        } else {
          message.error("Failed to checkout trainee. Please try again.")
        }
      },
    })
  }

  const columns = [
    {
      title: "NAME",
      dataIndex: "name",
      key: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: "DESIGNATION",
      dataIndex: "designation",
      key: "designation",
      filters: [
        { text: "SSE", value: "SSE" },
        { text: "JE", value: "JE" },
        { text: "Tech-I", value: "Tech-I" },
        { text: "Tech-II", value: "Tech-II" },
        { text: "AJE", value: "AJE" },
      ],
      onFilter: (value, record) => record.designation === value,
    },
    {
      title: "DIVISION",
      dataIndex: "division",
      key: "division",
      sorter: (a, b) => a.division.localeCompare(b.division),
    },
    {
      title: "TRAINING UNDER",
      dataIndex: "training_under",
      key: "training_under",
      sorter: (a, b) => (a.training_under || '').localeCompare(b.training_under || ''),
    },
    {
      title: "FROM",
      dataIndex: "from",
      key: "from",
      sorter: (a, b) => new Date(a.from) - new Date(b.from),
    },
    {
      title: "TO",
      dataIndex: "to",
      key: "to",
      sorter: (a, b) => new Date(a.to) - new Date(b.to),
    },
    {
      title: "CHECKOUT DATE",
      dataIndex: "checkoutDate",
      key: "checkoutDate",
      sorter: (a, b) => new Date(a.checkoutDate) - new Date(b.checkoutDate),
    },
    {
      title: "MOBILE NO.",
      dataIndex: "mobile",
      key: "mobile",
    },
    {
      title: "ROOM",
      dataIndex: "roomNumber",
      key: "roomNumber",
      sorter: (a, b) => (a.roomNumber || 0) - (b.roomNumber || 0),
      render: (roomNumber) => roomNumber || "N/A",
    },
    {
      title: "AMENITIES",
      dataIndex: "amenities",
      key: "amenities",
      render: (amenities) => amenities ? (Array.isArray(amenities) ? amenities.join(", ") : amenities) : "N/A",
    },
    {
      title: "ACTIONS",
      key: "actions",
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            icon={<EyeOutlined />}
            size="small"
            onClick={(e) => {
              e.stopPropagation()
              handleViewTrainee(record)
            }}
          >
            View
          </Button>
          <Button
            icon={<EditOutlined />}
            size="small"
            onClick={(e) => {
              e.stopPropagation()
              handleEditTrainee(record)
            }}
          >
            Edit
          </Button>
          {record.status === "staying" && (
            <Button
              danger
              icon={<LogoutOutlined />}
              size="small"
              onClick={(e) => {
                e.stopPropagation()
                console.log("Checkout button clicked, record:", record)
                handleCheckoutTrainee(record)
              }}
            >
              Checkout
            </Button>
          )}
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
            selectedKeys={["3"]}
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
              Trainees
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
            {/* Search and Add Section */}
            <div style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                <Select value={selectedStatus} onChange={handleStatusChange} style={{ width: 150 }}>
                  <Option value="staying">Staying</Option>
                  <Option value="checked_out">Checked Out</Option>
                  <Option value="all">All</Option>
                </Select>
                <RangePicker
                  placeholder={["Start Date", "End Date"]}
                  format="DD-MM-YYYY"
                  onChange={(dates) => setDateRange(dates)}
                  style={{ width: 250 }}
                />
                <Input
                  placeholder="SEARCH"
                  prefix={<SearchOutlined />}
                  style={{ width: 300 }}
                  value={searchText}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
              <div style={{ display: "flex", gap: 16 }}>
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={handleAddTrainee}
                  style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
                >
                  ADD TRAINEE
                </Button>
                <Button
                  type="default"
                  icon={<ReloadOutlined />}
                  onClick={fetchTrainees}
                >
                  REFRESH TRAINEES
                </Button>
              </div>
            </div>

            {/* Trainees Table */}
            <Table
              columns={columns}
              dataSource={trainees}
              rowKey="id"
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} trainees`,
              }}
              style={{
                background: isDarkMode ? "#1f1f1f" : "#ffffff",
              }}
            />

            {/* Add/Edit Trainee Modal */}
            <Modal
              title={editingTrainee ? "Edit Trainee" : "Add New Trainee"}
              visible={isModalVisible}
              onOk={handleModalOk}
              onCancel={handleModalCancel}
              width={600}
            >
              <Form form={form} layout="vertical" name="add_trainee">
                <Form.Item name="name" label="Name" rules={nameValidation}>
                  <Input />
                </Form.Item>
                <Form.Item
                  name="designation"
                  label="Designation"
                  rules={[{ required: true, message: "Please select designation!" }]}
                >
                  <Select>
                    <Option value="SSE">SSE</Option>
                    <Option value="JE">JE</Option>
                    <Option value="Tech-I">Tech-I</Option>
                    <Option value="Tech-II">Tech-II</Option>
                    <Option value="AJE">AJE</Option>
                  </Select>
                </Form.Item>
                <Form.Item
                  name="division"
                  label="Division"
                  rules={[
                    { required: true, message: "Please input division!" },
                    { 
                      pattern: /^[a-zA-Z0-9\s/()-]+$/, 
                      message: "Division contains invalid characters!" 
                    }
                  ]}
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  name="mobile"
                  label="Mobile Number"
                  rules={phoneValidation}
                >
                  <Input maxLength={10} />
                </Form.Item>
                <Form.Item
                  name="roomNumber"
                  label="Room Number"
                  rules={[
                    {
                      required: !editingTrainee || editingTrainee.status === "staying",
                      message: "Please input room number!",
                    },
                  ]}
                >
                  <Input type="number" />
                </Form.Item>
                <Form.Item
                  name="from"
                  label="From Date"
                  rules={[{ required: true, message: "Please input from date!" }]}
                >
                  <Input placeholder="DD.MM.YYYY" />
                </Form.Item>
                <Form.Item
                  name="to"
                  label="To Date"
                  rules={[{ required: true, message: "Please input to date!" }]}
                >
                  <Input placeholder="DD.MM.YYYY" />
                </Form.Item>
                <Form.Item
                  name="checkoutDate"
                  label="Checkout Date"
                  rules={[{ required: true, message: "Please input checkout date!" }]}>
                  <Input placeholder="DD.MM.YYYY" />
                </Form.Item>
              </Form>
            </Modal>
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  )
}

export default Trainees
