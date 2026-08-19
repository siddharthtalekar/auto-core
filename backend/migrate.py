import sqlite3

def run_migration():
    conn = sqlite3.connect('../data/personal-os.db')
    cursor = conn.cursor()
    
    # Add columns to tasks if they don't exist
    try:
        cursor.execute("ALTER TABLE tasks ADD COLUMN due_date VARCHAR")
    except sqlite3.OperationalError:
        pass
    try:
        cursor.execute("ALTER TABLE tasks ADD COLUMN description VARCHAR")
    except sqlite3.OperationalError:
        pass
    try:
        cursor.execute("ALTER TABLE tasks ADD COLUMN sub_tasks VARCHAR")
    except sqlite3.OperationalError:
        pass

    # Add columns to notes if they don't exist
    try:
        cursor.execute("ALTER TABLE notes ADD COLUMN hub VARCHAR DEFAULT 'Personal'")
    except sqlite3.OperationalError:
        pass
    try:
        cursor.execute("ALTER TABLE notes ADD COLUMN tags VARCHAR")
    except sqlite3.OperationalError:
        pass
    try:
        cursor.execute("ALTER TABLE notes ADD COLUMN is_pinned BOOLEAN DEFAULT 0")
    except sqlite3.OperationalError:
        pass

    conn.commit()
    conn.close()
    print("Migration successful")

if __name__ == "__main__":
    run_migration()
