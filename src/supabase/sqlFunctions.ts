import supabase from './supabaseConfig';

/**
 * Create SQL functions needed for the database operations
 * These functions will be used to add columns if they don't exist
 */
export const createSqlFunctions = async () => {
  console.log('Setting up SQL functions...');
  
  try {
    // Create the exec_sql function first (needed to run SQL directly)
    await createExecSqlFunction();
    
    // Create the add_column function
    await createAddColumnFunction();
    
    // Create the get_column_info function
    await createGetColumnInfoFunction();
    
    console.log('SQL functions created successfully');
    return true;
  } catch (error) {
    console.error('Error setting up SQL functions:', error);
    return false;
  }
};

/**
 * Creates a function to execute arbitrary SQL (required for other functions)
 */
export const createExecSqlFunction = async () => {
  // This needs to be done directly in Supabase SQL Editor as it requires admin privileges:
  /*
    -- This function allows executing arbitrary SQL
    -- NOTE: This is dangerous in production and should be restricted!
    CREATE OR REPLACE FUNCTION exec_sql(sql text)
    RETURNS void AS $$
    BEGIN
      EXECUTE sql;
    END;
    $$ LANGUAGE plpgsql SECURITY DEFINER;
  */
  
  console.log('NOTE: exec_sql function must be created manually in the Supabase SQL Editor');
  console.log('The following SQL should be executed in the Supabase dashboard:');
  console.log(`
    -- This function allows executing arbitrary SQL
    -- NOTE: This is dangerous in production and should be restricted!
    CREATE OR REPLACE FUNCTION exec_sql(sql text)
    RETURNS void AS $$
    BEGIN
      EXECUTE sql;
    END;
    $$ LANGUAGE plpgsql SECURITY DEFINER;
  `);
  
  return true;
};

/**
 * Creates the SQL function to add a column if it doesn't exist
 */
export const createAddColumnFunction = async () => {
  // First check if exec_sql function exists
  try {
    const { error: testError } = await supabase.rpc('exec_sql', { sql: 'SELECT 1' });
    
    if (testError) {
      console.error('exec_sql function does not exist or is not accessible:', testError);
      console.log('Please create the exec_sql function in the Supabase SQL Editor first');
      return false;
    }
    
    // Function exists, proceed with creating add_column_if_not_exists
    const createFunctionSQL = `
      CREATE OR REPLACE FUNCTION add_column_if_not_exists(
        table_name text,
        column_name text,
        column_type text
      ) RETURNS void AS $$
      BEGIN
        IF NOT EXISTS (
          SELECT FROM information_schema.columns 
          WHERE table_name = $1 
          AND column_name = $2
        ) THEN
          EXECUTE format('ALTER TABLE %I ADD COLUMN %I %s', 
                        $1, $2, $3);
        END IF;
      END;
      $$ LANGUAGE plpgsql SECURITY DEFINER;
    `;
    
    const { error } = await supabase.rpc('exec_sql', { sql: createFunctionSQL });
    
    if (error) {
      console.error('Error creating add_column_if_not_exists function:', error);
      return false;
    }
    
    console.log('add_column_if_not_exists function created successfully');
    return true;
  } catch (error) {
    console.error('Error creating add_column_if_not_exists function:', error);
    return false;
  }
};

/**
 * Creates the SQL function to get column information
 */
export const createGetColumnInfoFunction = async () => {
  try {
    // First check if exec_sql function exists
    const { error: testError } = await supabase.rpc('exec_sql', { sql: 'SELECT 1' });
    
    if (testError) {
      console.error('exec_sql function does not exist or is not accessible:', testError);
      console.log('Please create the exec_sql function in the Supabase SQL Editor first');
      return false;
    }
    
    const createFunctionSQL = `
      CREATE OR REPLACE FUNCTION get_column_info(
        _table_name text,
        _column_name text
      ) RETURNS TABLE (
        column_name text,
        data_type text
      ) AS $$
      BEGIN
        RETURN QUERY
        SELECT c.column_name, c.data_type
        FROM information_schema.columns c
        WHERE c.table_name = _table_name
        AND c.column_name = _column_name;
      END;
      $$ LANGUAGE plpgsql SECURITY DEFINER;
    `;
    
    const { error } = await supabase.rpc('exec_sql', { sql: createFunctionSQL });
    
    if (error) {
      console.error('Error creating get_column_info function:', error);
      return false;
    }
    
    console.log('get_column_info function created successfully');
    return true;
  } catch (error) {
    console.error('Error creating get_column_info function:', error);
    return false;
  }
}; 