"""Agent 安全控制单元测试."""

from app.agent.safety import strip_pii, validate_file


class TestPIIStripping:
    def test_phone_number_stripped(self):
        text = "联系人电话：13812345678"
        result = strip_pii(text)
        assert "13812345678" not in result

    def test_id_card_stripped(self):
        text = "身份证号：110101199001011234"
        result = strip_pii(text)
        assert "110101199001011234" not in result


class TestFileValidation:
    def test_valid_extension(self, tmp_path):
        f = tmp_path / "test.docx"
        f.write_text("test")
        assert validate_file(str(f))

    def test_invalid_extension(self, tmp_path):
        f = tmp_path / "test.exe"
        f.write_text("test")
        assert not validate_file(str(f))
