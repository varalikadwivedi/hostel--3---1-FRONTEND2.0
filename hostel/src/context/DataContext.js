
import { createContext, useContext, useState, useEffect } from "react"
import { roomAPI, userAPI } from "../services/api"
import { bookingAPI } from "../services/bookingAPI"

const DataContext = createContext()

export const DataProvider = ({ children }) => {
  const [trainees, setTrainees] = useState({ A: [], B: [], C: [] })
  const [rooms, setRooms] = useState({ A: [], B: [], C: [] })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch rooms from API
  const fetchRooms = async (block = null) => {
    setLoading(true)
    setError(null)
    try {
      const filters = block ? { block } : {}
      const response = await roomAPI.getAllRooms(filters)
      
      // Group rooms by block
      const roomsByBlock = { A: [], B: [], C: [] }
      
      response.forEach(room => {
        const roomData = {
          id: room.id,
          number: parseInt(room.room_number),
          status: room.status,
          type: room.room_type,
          capacity: room.capacity,
          block: room.block,
          beds: room.capacity,
          is_available: room.is_available
        }
        
        if (roomsByBlock[room.block]) {
          roomsByBlock[room.block].push(roomData)
        }
      })
      
      // Sort rooms by number
      Object.keys(roomsByBlock).forEach(block => {
        roomsByBlock[block].sort((a, b) => a.number - b.number)
      })
      
      setRooms(roomsByBlock)
    } catch (err) {
      setError(err.message)
      console.error("Error fetching rooms:", err)
    } finally {
      setLoading(false)
    }
  }

  // Add new room
  const addRoom = async (roomData, block) => {
    try {
      // Validate required fields
      if (!roomData.number || roomData.number <= 0) {
        throw new Error('Room number is required and must be positive');
      }
      if (!roomData.type) {
        throw new Error('Room type is required');
      }
      if (!block || !['A', 'B', 'C'].includes(block)) {
        throw new Error('Valid block (A, B, or C) is required');
      }

      const newRoom = await roomAPI.createRoom({
        room_number: roomData.number.toString(),
        capacity: roomData.capacity || 1,
        room_type: roomData.type,
        price_per_month: 0,
        block: block,
        status: roomData.status || 'vacant',
        building: 'Hostel'
      })
      
      await fetchRooms(block)
      return true
    } catch (err) {
      console.error("Error adding room:", err)
      throw new Error(err.message || 'Failed to add room. Please check if the room number already exists.');
    }
  }

  // Update room
  const updateRoom = async (roomId, roomData, block) => {
    try {
      await roomAPI.updateRoom(roomId, {
        ...roomData,
        room_number: roomData.number?.toString() || roomData.room_number
      })
      
      await fetchRooms(block)
      return true
    } catch (err) {
      console.error("Error updating room:", err);
      throw err
    }
  }

  // Delete room
  const deleteRoom = async (roomId, block) => {
    try {
      await roomAPI.deleteRoom(roomId)
      await fetchRooms(block)
      return true
    } catch (err) {
      console.error("Error deleting room:", err)
      throw err
    }
  }

  // Fetch trainees (students) from API with booking information
  const fetchTrainees = async () => {
    setLoading(true)
    setError(null)
    try {
      console.log('=== FETCH TRAINEES STARTED ===');
      console.log('Fetching trainees from API...');
      
      // Get all users with role 'student'
      const usersResponse = await userAPI.getAllUsers('student')
      console.log('Users API response length:', usersResponse.length);
      console.log('Users API response sample:', usersResponse.slice(0, 3));
      
      // Get all bookings to match with users
      const bookingsResponse = await bookingAPI.getAllBookings()
      console.log('Bookings API response length:', bookingsResponse.length);
      console.log('Bookings API response sample:', bookingsResponse.slice(0, 3));
      
      // Group trainees by block based on their room number
      const traineesByBlock = { A: [], B: [], C: [] }
      let usersWithRooms = 0;
      let usersWithoutRooms = 0;
      
      usersResponse.forEach(user => {
        if (user.room_number) {
          usersWithRooms++;
          const block = findRoomBlock(user.room_number)
          
          // Find booking for this user
          const userBooking = bookingsResponse.find(booking => 
            booking.user_id === user.id && 
            (booking.status === 'confirmed' || booking.status === 'pending')
          )
          
          console.log(`User ${user.id} (${user.name}) - Room: ${user.room_number}, Booking found:`, !!userBooking);
          
          const traineeData = {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            designation: user.designation || '',
            division: user.division || '',
            training_under: user.training_under || '',
            emergency_contact_name: user.emergency_contact_name || '',
            emergency_contact_relation: user.emergency_contact_relation || '',
            emergency_contact_number: user.emergency_contact_number || '',
            room_number: user.room_number,
            block: block,
            enrollment_number: user.enrollment_number,
            created_at: user.created_at,
            // Add booking information if available
            from: userBooking ? userBooking.start_date : '',
            to: userBooking ? userBooking.end_date : '',
            status: userBooking ? (userBooking.status === 'confirmed' ? 'staying' : 'checked_out') : 'checked_out'
          }
          
          if (traineesByBlock[block]) {
            traineesByBlock[block].push(traineeData)
          }
        } else {
          usersWithoutRooms++;
          console.log(`User ${user.id} (${user.name}) - No room assigned`);
        }
      })
      
      console.log(`Users with rooms: ${usersWithRooms}, Users without rooms: ${usersWithoutRooms}`);
      
      // Sort trainees by name
      Object.keys(traineesByBlock).forEach(block => {
        traineesByBlock[block].sort((a, b) => a.name.localeCompare(b.name))
      })
      
      console.log('Trainees grouped by block:', {
        'Block A count': traineesByBlock.A.length,
        'Block B count': traineesByBlock.B.length,
        'Block C count': traineesByBlock.C.length,
        'Total trainees': traineesByBlock.A.length + traineesByBlock.B.length + traineesByBlock.C.length
      });
      
      console.log('Sample trainees from each block:', {
        'Block A sample': traineesByBlock.A.slice(0, 2),
        'Block B sample': traineesByBlock.B.slice(0, 2),
        'Block C sample': traineesByBlock.C.slice(0, 2)
      });
      
      setTrainees(traineesByBlock)
      console.log('=== FETCH TRAINEES COMPLETED ===');
    } catch (err) {
      setError(err.message)
      console.error("Error fetching trainees:", err)
      console.error("Error details:", err.response ? await err.response.text() : err.message)
    } finally {
      setLoading(false)
    }
  }

  // Fetch trainees on component mount
  useEffect(() => {
    fetchTrainees();
  }, []);

  // Get all trainees
  const getAllTrainees = () => {
    return [...trainees.A, ...trainees.B, ...trainees.C]
  }

  // Calculate occupancy statistics
  const getOccupancyStats = () => {
    const allRooms = [...rooms.A, ...rooms.B, ...rooms.C]
    const totalRooms = allRooms.length
    const occupiedRooms = allRooms.filter((room) => room.status === "occupied").length
    const vacantRooms = allRooms.filter((room) => room.status === "vacant").length

    return {
      total: totalRooms,
      occupied: occupiedRooms,
      vacant: vacantRooms,
      occupancyPercentage: totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0,
      vacancyPercentage: totalRooms > 0 ? Math.round((vacantRooms / totalRooms) * 100) : 0,
    }
  }

  // Find which block a room belongs to based on room number
  const findRoomBlock = (roomNumber) => {
    const num = Number.parseInt(roomNumber)
    if (num >= 1 && num <= 43) return "A"
    if (num >= 44 && num <= 86) return "B"
    if (num >= 87 && num <= 114) return "C"
    return "A" // default
  }

  // Get occupants for a room (placeholder - will be implemented with booking API)
  const getRoomOccupants = (roomNumber, block) => {
    return []
  }

  // Room allocation functions
  const allocateRoom = async (traineeData, roomNumber, block) => {
    try {
      console.log('Starting room allocation process...');
      console.log('Trainee data:', traineeData);
      console.log('Room number:', roomNumber);
      console.log('Block:', block);

      // Validate inputs
      if (!traineeData || !roomNumber || !block) {
        throw new Error('Missing required parameters for room allocation');
      }

      // Check if room exists
      const room = rooms[block]?.find(r => r.number === roomNumber);
      if (!room) {
        console.error(`Room ${roomNumber} not found in block ${block}`);
        throw new Error(`Room ${roomNumber} not found in block ${block}`);
      }

      if (!room.is_available) {
        console.error(`Room ${roomNumber} in block ${block} is not available`);
        throw new Error(`Room ${roomNumber} is not available`);
      }
      console.log('Found available room:', room);

      console.log('Found room:', room);

      // Generate email from name with valid domain format
      const email = `${traineeData.name.toLowerCase().replace(/\s+/g, '.')}@hostel.com`;
      
      // Create user for the trainee first with all collected data
      const userData = {
        name: traineeData.name,
        email: email,
        role: 'student',
        phone: traineeData.mobile || '',
        address: '',
        enrollment_number: `ENR${Date.now().toString().slice(-6)}`,
        designation: traineeData.designation || '',
        division: traineeData.division || '',
        training_under: traineeData.trainingUnder || '',
        emergency_contact_name: traineeData.emergencyContact?.name || '',
        emergency_contact_number: traineeData.emergencyContact?.contact || '',
        emergency_contact_relation: traineeData.emergencyContact?.relation || ''
      };

      console.log('Creating user with data:', userData);
      const newUser = await userAPI.createUser(userData);
      console.log('User created successfully:', newUser);
      
      // Create booking for trainee using admin endpoint
      const bookingData = {
        user_id: newUser.user.id, // Use the created user's ID
        room_id: room.id,
        start_date: traineeData.start_date || new Date().toISOString().split('T')[0],
        end_date: traineeData.end_date || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        total_amount: traineeData.total_amount || 0,
        status: 'confirmed'
      };

      console.log('Creating booking with data:', bookingData);
      // Use admin booking API for room allocation
      const newBooking = await bookingAPI.createAdminBooking(bookingData);
      console.log('Booking created successfully:', newBooking);
      
      // Update room status - provide all required fields for room update
      const roomUpdateData = { 
        room_number: room.number.toString(), // Convert to string as expected by backend
        capacity: room.capacity,
        room_type: room.type,
        price_per_month: 0, // Default value
        amenities: '', // Default value
        floor: 1, // Default value
        building: 'Hostel', // Default value
        block: room.block,
        status: 'occupied',
        is_available: false 
      };

      console.log('Updating room status:', roomUpdateData);
      await roomAPI.updateRoom(room.id, roomUpdateData);
      console.log('Room status updated successfully');

      // Refresh rooms data
      console.log('Refreshing rooms data...');
      await fetchRooms(block);
      console.log('Rooms data refreshed');

      // Fetch trainees after successful allocation
      console.log('Fetching trainees data...');
      await fetchTrainees();
      console.log('Trainees data fetched');

      const result = {
        ...traineeData,
        user_id: newUser.user.id,
        booking_id: newBooking.booking?.id || newBooking.id,
        room_number: roomNumber,
        block: block,
        allocated: true,
        tempPassword: newUser.user.tempPassword // Include temp password for reference
      };

      console.log('Room allocation completed successfully:', result);
      return result;
    } catch (error) {
      console.error('Room allocation error:', error);
      throw new Error(error.message || 'Failed to allocate room. Please try again.');
    }
  };

  const deallocateRoom = async (bookingId, roomId, block) => {
    try {
      // Update booking status
      await bookingAPI.updateBookingStatus(bookingId, 'completed');
      
      // Update room status - provide all required fields for room update
      await roomAPI.updateRoom(roomId, { 
        room_number: roomId.toString(), // Use room ID as fallback, but this needs the actual room data
        capacity: 1, // Default value
        room_type: 'single', // Default value
        price_per_month: 0, // Default value
        amenities: '', // Default value
        floor: 1, // Default value
        building: 'Hostel', // Default value
        block: 'A', // Default value, should be passed as parameter
        status: 'vacant',
        is_available: true 
      });
      
      // Refresh rooms data
      await fetchRooms(block);
      
      return true;
    } catch (error) {
      console.error('Room deallocation error:', error);
      throw error;
    }
  };

  const checkoutTrainee = async (bookingId, roomId, block) => {
    try {
      const result = await deallocateRoom(bookingId, roomId, block);
      // Refresh trainees data after successful checkout
      await fetchTrainees();
      return result;
    } catch (error) {
      console.error('Checkout trainee error:', error);
      throw error;
    }
  };

  const updateTrainee = async (traineeId, traineeData) => {
    try {
      await bookingAPI.updateBooking(traineeId, traineeData);
      // Refresh trainees data after successful update
      await fetchTrainees();
      return true;
    } catch (error) {
      console.error('Update trainee error:', error);
      throw error;
    }
  };

  const value = {
    trainees,
    rooms,
    loading,
    error,
    fetchRooms,
    addRoom,
    updateRoom,
    deleteRoom,
    fetchTrainees,
    getAllTrainees,
    getOccupancyStats,
    findRoomBlock,
    getRoomOccupants,
    allocateRoom,
    deallocateRoom,
    checkoutTrainee,
    updateTrainee,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export const useData = () => {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}
