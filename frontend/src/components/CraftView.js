/**
 * FILE: components/CraftView.js
 */
const CraftView = ({ inventory, templates, userReputation, cafeContract, account, refresh }) => {
    const styles = window.appStyles;
    const [loading, setLoading] = React.useState(false);
    const [availableRecipes, setAvailableRecipes] = React.useState([]);

    // 1. Hàm lấy công thức từ Smart Contract
    const fetchRecipes = async () => {
        // Kiểm tra đầu vào
        if (!cafeContract) {
            console.log("🛠️ CraftView: Chờ kết nối Contract...");
            return;
        }
        if (!templates || templates.length === 0) {
            console.log("🛠️ CraftView: Chờ danh sách vật phẩm (Templates)...");
            return;
        }

        try {
            const recipesFound = [];
            console.log("🔍 Đang quét công thức cho", templates.length, "vật phẩm...");

            for (let temp of templates) {
    try {
        const recipeData = await cafeContract.recipes(temp.contractId);
        
        // 1. Lấy trạng thái active (index 3)
        const isActive = recipeData.active !== undefined ? recipeData.active : recipeData[3];

        console.log(`- ID ${temp.contractId} (${temp.name}): active =`, isActive);

        if (isActive === true) {
            // 2. Ép kiểu mảng an toàn: dùng Array.from hoặc đảm bảo nó là mảng
            // Trong Ethers v5, mảng trong Struct thường nằm trực tiếp ở tên thuộc tính hoặc index
            const rawInputs = recipeData.inputIds || recipeData[0];
            const rawAmounts = recipeData.amounts || recipeData[1];

            recipesFound.push({
                ...temp,
                // Dùng Array.from để đảm bảo có thể .map()
                inputIds: Array.from(rawInputs).map(id => id.toNumber()),
                amounts: Array.from(rawAmounts).map(a => a.toNumber()),
                toolId: (recipeData.toolId || recipeData[2]).toNumber()
            });
        }
    } catch (e) {
        console.error(`❌ Lỗi phân tích món ${temp.contractId}:`, e);
    }
}
            console.log("✅ Tổng cộng tìm thấy:", recipesFound.length, "công thức.");
            setAvailableRecipes(recipesFound);
        } catch (err) {
            console.error("❌ Lỗi quét công thức:", err);
        }
    };

    // 2. Tự động chạy lại khi dữ liệu đầu vào thay đổi
    const [isLoaded, setIsLoaded] = React.useState(false);

React.useEffect(() => {
    // Chỉ fetch nếu chưa có dữ liệu và đã có đủ thông tin contract/templates
    if (cafeContract && templates.length > 0 && !isLoaded) {
        fetchRecipes();
        setIsLoaded(true); // Đánh dấu đã nạp xong
    }
}, [templates, cafeContract, isLoaded]);

    const handleCraft = async (id) => {
        if (loading) return;
        setLoading(true);
        try {
            const tx = await cafeContract.craft(id);
            window.showToast("⏳ Đang bắt đầu pha chế...", "success");
            await tx.wait();
            window.showToast("☕ Thành công! Check kho đồ nhé.", "success");
            refresh(account, cafeContract);
        } catch (err) {
            console.error(err);
            window.showToast("Lỗi pha chế! Kiểm tra nguyên liệu.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h2 style={{ color: '#3e2723', textAlign: 'center', marginBottom: '20px' }}>🍳 Xưởng Pha Chế</h2>
            
            {availableRecipes.length === 0 ? (
                <div style={{ ...styles.glassCard, padding: '50px', color: '#888' }}>
                    <div style={{ fontSize: '40px' }}>🥣</div>
                    <p>Chưa có công thức nào được thiết lập trên Blockchain.</p>
                    <p style={{ fontSize: '12px' }}>Gợi ý: Admin hãy vào tab Admin để "Xác nhận công thức" cho Espresso (ID 3).</p>
                </div>
            ) : (
                <div style={styles.grid}>
                    {availableRecipes.map(recipe => (
                        <div key={recipe.contractId} style={styles.glassCard}>
                            <img src={recipe.imageUrl} style={{ width: '80px', height: '80px', objectFit: 'contain' }} />
                            <h3>{recipe.name}</h3>
                            <div style={{ fontSize: '12px', textAlign: 'left', background: '#f9f9f9', padding: '10px', borderRadius: '10px' }}>
                                <strong>Yêu cầu:</strong>
                                {recipe.inputIds.map((id, idx) => (
                                    <div key={idx}>- {window.getItemName(id)}: x{recipe.amounts[idx]}</div>
                                ))}
                                {recipe.toolId > 0 && <div style={{ color: '#d32f2f' }}>- 🛠️ {window.getItemName(recipe.toolId)}</div>}
                            </div>
                            <button 
                                onClick={() => handleCraft(recipe.contractId)}
                                disabled={loading}
                                style={{ ...styles.buyBtn, marginTop: '15px' }}
                            >
                                {loading ? "ĐANG PHA..." : "BẮT ĐẦU"}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};